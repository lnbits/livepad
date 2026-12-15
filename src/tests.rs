use crate::{
    api, document,
    room::{self, Room},
};
use base64::{Engine, engine::general_purpose::STANDARD};
use serde_json::json;
use yrs::{Doc, GetString, ReadTxn, StateVector, Text, Transact, Update, updates::decoder::Decode};

fn update(client: u64, text: &str, root: &str) -> String {
    let doc = Doc::with_client_id(client);
    let content = doc.get_or_insert_text(root);
    content.insert(&mut doc.transact_mut(), 0, text);
    STANDARD.encode(
        doc.transact()
            .encode_state_as_update_v1(&StateVector::default()),
    )
}
fn read(blob: &str) -> String {
    let doc = Doc::with_client_id(777);
    let text = doc.get_or_insert_text("content");
    let update = Update::decode_v1(&STANDARD.decode(blob).unwrap()).unwrap();
    doc.transact_mut().apply_update(update).unwrap();
    text.get_string(&doc.transact())
}
fn join(room: &mut Room, id: &str, now: u64) -> String {
    room.join("", id.into(), "private".into(), now).unwrap()
}

#[test]
fn validate_names() {
    assert_eq!(
        api::name(&json!({"name":"  Public notes  "})).unwrap(),
        "Public notes"
    );
    for invalid in [
        json!(" "),
        json!("x".repeat(257)),
        json!(123),
        json!("abc\nxyz"),
    ] {
        assert!(api::name(&json!({"name":invalid})).is_err())
    }
}
#[test]
fn concurrent_text_merges_and_replays() {
    let a = update(1, "hello ", "content");
    let b = update(2, "world", "content");
    let ab = document::merge(&a, &b).unwrap();
    let ba = document::merge(&b, &a).unwrap();
    assert_eq!(read(&ab), "hello world");
    assert_eq!(read(&ab), read(&ba));
    assert_eq!(ab, document::merge(&ab, &a).unwrap());
}
#[test]
fn character_limit_matches_the_browser() {
    for text in ["🍎".repeat(10_000), "漢".repeat(20_000)] {
        let blob = update(4, &text, "content");
        assert_eq!(read(&document::merge("", &blob).unwrap()), text);
        assert_eq!(
            document::merge(&blob, &update(3, "a", "content")),
            Err(document::OVERSIZE)
        );
    }
}
#[test]
fn reject_bad_documents() {
    for invalid in [
        "".into(),
        "????".into(),
        STANDARD.encode([1, 0]),
        update(3, "a", "other"),
        "A".repeat(document::MAX_BLOB + 1),
    ] {
        assert!(document::merge("", &invalid).is_err());
    }
}
#[test]
fn room_admission_lease_expiry_and_isolation() {
    let mut room = Room::default();
    let token = join(&mut room, "one", 0);
    for i in 1..10 {
        join(&mut room, &i.to_string(), 0);
    }
    assert_eq!(
        room.join("", "eleven".into(), "channel".into(), 10),
        Err("Room full.")
    );
    assert_eq!(
        room.join(&token, "ignored".into(), "other".into(), 10)
            .unwrap(),
        token
    );
    assert_eq!(room.channel, "private");
    assert!(room.touch("foreign", 10).is_err());
    assert!(Room::default().touch(&token, 10).is_err());
    join(&mut room, "eleven", 30);
    assert!(room.touch("2", 30).is_err());
    room.touch(&token, 30).unwrap();
    assert!(!room.state(&token, 30).to_string().contains("eleven"));
}
#[test]
fn monotonic_commands_and_duplicate_delivery() {
    let mut room = Room::default();
    let token = join(&mut room, "one", 3);
    assert!(room.accept(&token, 2, 4).is_err());
    assert!(room.accept(&token, 1, 4).unwrap());
    assert!(!room.accept(&token, 1, 4).unwrap());
    let mut reopened: Room = serde_json::from_str(&serde_json::to_string(&room).unwrap()).unwrap();
    assert!(!reopened.accept(&token, 1, 5).unwrap());
    assert!(reopened.accept(&token, 2, 5).unwrap());
}
#[test]
fn playback_speed_pause_resume_and_restart() {
    let mut room = Room::default();
    join(&mut room, "a", 0);
    assert!(room.playback("play", 0).is_err());
    room.playback("open", 0).unwrap();
    room.playback("play", 0).unwrap();
    room.playback("faster", 30).unwrap();
    assert_eq!(room.state("a", 30)["teleprompter"]["position"], 70.);
    room.playback("pause", 60).unwrap();
    assert_eq!(room.state("a", 660)["teleprompter"]["position"], 150.);
    room.playback("play", 660).unwrap();
    assert_eq!(room.state("a", 690)["teleprompter"]["position"], 230.);
    room.playback("restart", 690).unwrap();
    assert_eq!(room.state("a", 690)["teleprompter"]["position"], 0.);
    room.playback("cancel", 690).unwrap();
    assert_eq!(room.state("a", 700)["teleprompter"]["active"], false);
}
#[test]
fn playback_bounded_and_reset_on_last_departure() {
    let mut room = Room::default();
    join(&mut room, "a", 0);
    join(&mut room, "b", 0);
    room.playback("open", 0).unwrap();
    assert!(room.playback("destroy", 1).is_err());
    for (action, limit) in [("slower", 40), ("faster", 300)] {
        for _ in 0..20 {
            room.playback(action, 1).unwrap();
        }
        assert_eq!(room.state("b", 1)["teleprompter"]["speed"], limit);
    }
    room.leave("a", 1);
    assert_eq!(room.state("b", 1)["teleprompter"]["active"], true);
    room.leave("b", 2);
    join(&mut room, "c", 3);
    assert_eq!(room.state("c", 3)["teleprompter"]["active"], false);
    assert_eq!(room.state("c", 3)["teleprompter"]["speed"], 140);
}
#[test]
fn twenty_distinct_slots_per_pad() {
    let slots: std::collections::BTreeSet<_> = (1..=42).map(|i| room::key("pad_a", i)).collect();
    assert_eq!(slots.len(), 20);
    assert_eq!(room::key("pad_a", 1), room::key("pad_a", 21));
    assert!(!slots.contains(&room::key("pad_b", 1)));
}

#[test]
fn reject_hidden_keys_and_rich_text() {
    use yrs::{Map, types::Attrs};
    for doc in [Doc::with_client_id(1), Doc::with_client_id(2)] {
        if doc.client_id() == yrs::ClientID::new(1) {
            let map = doc.get_or_insert_map("content");
            map.insert(&mut doc.transact_mut(), "hidden", "other");
        } else {
            let text = doc.get_or_insert_text("content");
            text.insert_with_attributes(
                &mut doc.transact_mut(),
                0,
                "test",
                Attrs::from([("b".into(), true.into())]),
            );
        }
        let encoded = STANDARD.encode(
            doc.transact()
                .encode_state_as_update_v1(&StateVector::default()),
        );
        assert!(document::merge("", &encoded).is_err());
    }
}
