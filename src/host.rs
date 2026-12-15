use crate::{Result, lnbits::extension::host as wit};
use serde::{Serialize, de::DeserializeOwned};

pub fn id(prefix: &str) -> String {
    wit::random_id(&wit::RandomIdRequest {
        prefix: prefix.into(),
    })
    .id
}

pub fn now() -> u64 {
    wit::now().timestamp
}

pub fn get<T: DeserializeOwned>(table: &str, id: &str) -> Result<T> {
    get_in(table, id, None)
}

pub fn get_in<T: DeserializeOwned>(table: &str, id: &str, tx_id: Option<&str>) -> Result<T> {
    let row = wit::storage_get(&wit::StorageGetRequest {
        tx_id: tx_id.map(str::to_owned),
        table: table.into(),
        id: id.into(),
    });
    serde_json::from_str(&row.data_json.ok_or("Record not found.")?)
        .map_err(|_| "Invalid stored row.")
}

pub fn set_in(table: &str, row: &impl Serialize, tx_id: Option<&str>) -> Result<()> {
    let data_json = serde_json::to_string(row).map_err(|_| "Invalid row.")?;
    if !wit::storage_set(&wit::StorageSetRequest {
        tx_id: tx_id.map(str::to_owned),
        table: table.into(),
        data_json,
    })
    .ok
    {
        return Err("Could not save record.");
    }
    Ok(())
}

pub fn remove(table: &str, id: &str, tx_id: &str) -> Result<()> {
    if !wit::storage_delete(&wit::StorageDeleteRequest {
        tx_id: Some(tx_id.into()),
        table: table.into(),
        id: id.into(),
    })
    .ok
    {
        return Err("Could not delete record.");
    }
    Ok(())
}

pub fn transaction<T>(op: impl FnOnce(&str) -> Result<T>) -> Result<T> {
    let tx = wit::storage_start_transaction();
    match op(&tx.tx_id) {
        Ok(value) if wit::storage_commit_transaction(&tx).ok => Ok(value),
        Ok(_) => Err("Storage commit failed."),
        Err(error) => {
            wit::storage_rollback_transaction(&tx);
            Err(error)
        }
    }
}
