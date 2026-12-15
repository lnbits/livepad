use crate::Result;
use base64::{Engine, engine::general_purpose::STANDARD};
use yrs::{
    Any, ClientID, Doc, GetString, Map, OffsetKind, Options, Out, ReadTxn, StateVector, Text,
    Transact, Update, updates::decoder::Decode,
};

pub const MAX_CHARS: usize = 20_000;
pub const MAX_BLOB: usize = 192 * 1024;
pub const OVERSIZE: &str = "Content exceeds 20000 characters or snapshot size limit.";

// Every request merges into a fresh in-memory replica. It makes no local edits,
// so its own client ID never appears in the encoded state.
pub fn merge(previous: &str, next: &str) -> Result<String> {
    let mut options = Options::with_guid_and_client_id("livepad".into(), ClientID::new(0));
    options.offset_kind = OffsetKind::Utf16;
    let doc = Doc::with_options(options);
    let content = doc.get_or_insert_text("content");
    if next.is_empty() {
        return Err("Missing update.");
    }
    for value in [previous, next] {
        if value.is_empty() {
            continue;
        }
        if value.len() > MAX_BLOB {
            return Err(OVERSIZE);
        }
        let raw = STANDARD
            .decode(value)
            .map_err(|_| "Invalid base64 update.")?;
        let update = Update::decode_v1(&raw).map_err(|_| "Invalid Yjs update.")?;
        doc.transact_mut()
            .apply_update(update)
            .map_err(|_| "Invalid document.")?;
    }
    let tx = doc.transact();
    if tx.store().pending_update().is_some() || tx.store().pending_ds().is_some() {
        return Err("Missing update dependencies.");
    }
    let text = content.get_string(&tx);
    let length = text.encode_utf16().count();
    if length > MAX_CHARS {
        return Err(OVERSIZE);
    }
    if tx.root_refs().any(|(name, _)| name != "content")
        || content.len(&tx) as usize != length
        || tx.get_map("content").is_some_and(|map| map.len(&tx) > 0)
        || content.diff(&tx, |_| ()).iter().any(|part| {
            part.attributes.is_some() || !matches!(part.insert, Out::Any(Any::String(_)))
        })
    {
        return Err("Use a plain Y.Text named content.");
    }
    let encoded = STANDARD.encode(tx.encode_state_as_update_v1(&StateVector::default()));
    if encoded.len() > MAX_BLOB {
        return Err(OVERSIZE);
    }
    Ok(encoded)
}
