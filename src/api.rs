use crate::{
    Result, document, host,
    lnbits::extension::host as wit,
    room::{self, Room},
};
use chrono::{DateTime, SecondsFormat};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

#[derive(Serialize, Deserialize)]
struct Pad {
    id: String,
    name: String,
    created_at: u64,
    updated_at: u64,
}
impl Pad {
    fn view(&self) -> Value {
        json!({"id":self.id,"name":self.name,"created_at":date(self.created_at),"updated_at":date(self.updated_at)})
    }
}
#[derive(Deserialize)]
struct Snapshot {
    revision: u64,
    update_blob: String,
}

pub fn pads(input: Value) -> Result {
    let mut filters = json!({});
    for (field, key) in [("created_at", "createdAt"), ("updated_at", "updatedAt")] {
        if let Some(raw) = input[key].as_str() {
            let ts = DateTime::parse_from_rfc3339(raw)
                .map_err(|_| "Invalid datetime.")?
                .timestamp();
            filters[field] = json!(ts);
        }
    }
    let sort = match input["sortby"].as_str().unwrap_or("updated_at") {
        field @ ("id" | "name" | "created_at" | "updated_at") => field,
        "content" => "updated_at",
        _ => return Err("Unknown sort column."),
    };
    let search = input["search"].as_str().unwrap_or("");
    if search.len() > 256 {
        return Err("Search text is too long.");
    }
    let number = |field: &str, default: u32| {
        input.get(field).map_or(Ok(default), |v| {
            v.as_str()
                .and_then(|n| n.parse::<u32>().ok())
                .ok_or("Invalid pagination.")
        })
    };
    let limit = number("limit", 10)?;
    let page = wit::storage_get_paginated(&wit::StoragePaginatedRequest {
        table: "pads".into(),
        filters_json: filters.to_string(),
        search: search.into(),
        search_fields: vec!["name".into()],
        sort_by: sort.into(),
        descending: input["direction"] != "asc",
        limit: if limit == 0 { 1000 } else { limit.min(1000) },
        offset: number("offset", 0)?,
        tx_id: None,
    });
    let rows: Vec<Pad> = serde_json::from_str(&page.rows_json).map_err(|_| "Invalid pad list.")?;
    Ok(json!({"data":rows.iter().map(Pad::view).collect::<Vec<_>>(),"total":page.total}))
}

pub fn create_pad(input: Value) -> Result {
    let now = host::now();
    let pad = Pad {
        id: host::id("pad"),
        name: name(&input)?,
        created_at: now,
        updated_at: now,
    };
    host::transaction(|tx| {
        host::set_in("pads", &pad, Some(tx))?;
        save_room(&pad.id, &Room::default(), tx)?;
        Ok(pad.view())
    })
}
pub fn get_pad(input: Value) -> Result {
    let pad: Pad = host::get("pads", id(&input)?)?;
    Ok(pad.view())
}
pub fn rename_pad(input: Value) -> Result {
    host::transaction(|tx| {
        let mut pad: Pad = host::get_in("pads", id(&input)?, Some(tx))?;
        pad.name = name(&input)?;
        pad.updated_at = host::now();
        host::set_in("pads", &pad, Some(tx))?;
        Ok(pad.view())
    })
}
pub fn delete_pad(input: Value) -> Result {
    let id = id(&input)?;
    let room = host::transaction(|tx| {
        let room = read_room(id, Some(tx))?;
        for n in 1..=room.revision.min(room::RETAIN) {
            host::remove("snapshots", &room::key(id, n), tx)?;
        }
        host::remove("rooms", id, tx)?;
        host::remove("pads", id, tx)?;
        Ok(room)
    })?;
    publish(&room);
    Ok(json!({"success":true,"message":"Pads Deleted"}))
}
pub fn snapshot(input: Value) -> Result {
    let id = id(&input)?;
    let pad: Pad = host::get("pads", id)?;
    let room = read_room(id, None)?;
    let blob = latest(id, &room)?;
    Ok(json!({"name":pad.name,"revision":room.revision,"exists":blob.is_some(),"update_blob":blob}))
}
pub fn command(input: Value) -> Result {
    let id = id(&input)?;
    let token = input["session"].as_str().unwrap_or("");
    let action = input["action"].as_str().ok_or("Missing action.")?;
    let now = host::now();
    let (result, signal) = host::transaction(|tx| {
        let mut room = read_room(id, Some(tx))?;
        let before = room.sequence;
        let mut session = token.to_owned();
        match action {
            "join" => session = room.join(token, host::id("peer"), host::id("room"), now)?,
            "leave" => room.leave(token, now),
            "ping" | "sync" => room.touch(token, now)?,
            action => {
                if room.accept(token, counter(&input)?, now)? {
                    room.playback(action, now)?
                }
            }
        }
        save_room(id, &room, tx)?;
        Ok((
            room.state(&session, now),
            (before != room.sequence).then_some(room),
        ))
    })?;
    if let Some(room) = signal {
        publish(&room)
    }
    Ok(result)
}
pub fn update_snapshot(input: Value) -> Result {
    let id = id(&input)?;
    let token = input["session"].as_str().ok_or("Session expired.")?;
    let mut room = read_room(id, None)?;
    let now = host::now();
    let mut changed = false;
    // All exports share the owner lock. Merge before starting the short storage
    // transaction so decoding an untrusted update cannot hold a database lock.
    if room.accept(token, counter(&input)?, now)? {
        let original = latest(id, &room)?.unwrap_or_default();
        let incoming = input["update_blob"].as_str().ok_or("Missing update.")?;
        let blob = document::merge(&original, incoming)?;
        changed = blob != original;
        let previous = room.revision;
        host::transaction(|tx| {
            let stored = read_room(id, Some(tx))?;
            if stored.revision != previous || stored.sequence != room.sequence {
                return Err("Unexpected command number.");
            }
            if changed {
                room.revision += 1;
                room.sequence += 1;
                let row = json!({"id":room::key(id,room.revision),"revision":room.revision,"update_blob":blob});
                host::set_in("snapshots", &row, Some(tx))?;
                let mut pad: Pad = host::get_in("pads", id, Some(tx))?;
                pad.updated_at = now;
                host::set_in("pads", &pad, Some(tx))?;
            }
            save_room(id, &room, tx)
        })?;
    }
    if changed {
        publish(&room)
    }
    let mut response = room.state(token, now);
    response["ok"] = json!(true);
    response["final"] = json!(input["final"] == true);
    response["rate_limited"] = json!(false);
    Ok(response)
}

fn publish(room: &Room) {
    if !room.channel.is_empty() {
        wit::websocket_publish(&wit::PublishRequest {
            item_id: room.channel.clone(),
            data_json: json!({"sequence":room.sequence}).to_string(),
        });
    }
}
fn read_room(id: &str, tx: Option<&str>) -> Result<Room> {
    let row: Value = host::get_in("rooms", id, tx)?;
    serde_json::from_str(row["state"].as_str().ok_or("Missing room state.")?)
        .map_err(|_| "Invalid room state.")
}
fn save_room(id: &str, room: &Room, tx: &str) -> Result<()> {
    let state = serde_json::to_string(room).map_err(|_| "Invalid state.")?;
    host::set_in("rooms", &json!({"id":id,"state":state}), Some(tx))
}
fn latest(id: &str, room: &Room) -> Result<Option<String>> {
    if room.revision == 0 {
        return Ok(None);
    }
    let row: Snapshot = host::get("snapshots", &room::key(id, room.revision))?;
    if row.revision != room.revision {
        return Err("Missing snapshot revision.");
    }
    Ok(Some(row.update_blob))
}
fn id(input: &Value) -> Result<&str> {
    input["pads_id"]
        .as_str()
        .filter(|s| s.starts_with("pad_") && s.len() <= 64)
        .ok_or("Record not found.")
}
fn counter(input: &Value) -> Result<u64> {
    input["counter"]
        .as_u64()
        .ok_or("Unexpected command number.")
}
pub fn name(input: &Value) -> Result<String> {
    input["name"]
        .as_str()
        .map(str::trim)
        .filter(|s| !s.is_empty() && s.len() <= 256 && !s.contains(char::is_control))
        .map(str::to_owned)
        .ok_or("Enter a pad name up to 256 bytes.")
}
fn date(ts: u64) -> String {
    DateTime::from_timestamp(ts as i64, 0)
        .map(|d| d.to_rfc3339_opts(SecondsFormat::Secs, true))
        .unwrap_or_default()
}
