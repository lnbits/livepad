mod api;
mod document;
mod host;
mod room;
#[cfg(test)]
mod tests;

use serde_json::{Value, json};
wit_bindgen::generate!({path:"wasm/livepad.wit",world:"livepad",generate_all});
struct Extension;
type Result<T = Value> = std::result::Result<T, &'static str>;

fn run(input: String, handler: fn(Value) -> Result, status: u16) -> String {
    let reply = serde_json::from_str(&input)
        .map_err(|_| "Invalid JSON.")
        .and_then(handler);
    let (status, body) = match reply {
        Ok(value) => (status, value),
        Err(detail) => (
            match detail {
                "Record not found." => 404,
                "Room full." | "Unexpected command number." | "Missing update dependencies." => 409,
                "Session expired." => 403,
                document::OVERSIZE => 413,
                _ => 400,
            },
            json!({"detail":detail}),
        ),
    };
    json!({"status":status,"body":body,"headers":{"Cache-Control":"no-store"}}).to_string()
}

macro_rules! routes{
 ($($name:ident:$code:literal),*)=>{impl Guest for Extension{
   $(fn $name(input:String)->String{run(input,api::$name,$code)})*
 }};
}
routes!(pads:200,create_pad:201,get_pad:200,rename_pad:201,delete_pad:200,snapshot:200,update_snapshot:201,command:200);
export!(Extension);
