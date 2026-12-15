use crate::Result;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::collections::BTreeMap;

pub const MAX_PEERS: usize = 10;
pub const RETAIN: u64 = 20;
const TTL: u64 = 30;

#[derive(Default, Serialize, Deserialize)]
pub struct Room {
    pub revision: u64,
    pub sequence: u64,
    pub channel: String,
    peers: BTreeMap<String, Member>,
    reader: Reader,
}
#[derive(Default, Serialize, Deserialize)]
struct Member {
    until: u64,
    acknowledged: u64,
}

#[derive(Serialize, Deserialize)]
struct Reader {
    active: bool,
    running: bool,
    speed: u16,
    position: f64,
    updated_at: u64,
}
impl Default for Reader {
    fn default() -> Self {
        Self {
            active: false,
            running: false,
            speed: 140,
            position: 0.0,
            updated_at: 0,
        }
    }
}

impl Room {
    pub fn join(
        &mut self,
        prior: &str,
        new_token: String,
        channel: String,
        now: u64,
    ) -> Result<String> {
        self.prune(now);
        if self.peers.is_empty() {
            self.channel = channel;
        }
        if let Some(peer) = self.peers.get_mut(prior) {
            peer.until = now + TTL;
            return Ok(prior.into());
        }
        if self.peers.len() >= MAX_PEERS {
            return Err("Room full.");
        }
        self.peers.insert(
            new_token.clone(),
            Member {
                until: now + TTL,
                acknowledged: 0,
            },
        );
        Ok(new_token)
    }
    pub fn touch(&mut self, token: &str, now: u64) -> Result<()> {
        self.prune(now);
        let member = self.peers.get_mut(token).ok_or("Session expired.")?;
        member.until = now + TTL;
        Ok(())
    }
    pub fn leave(&mut self, token: &str, now: u64) {
        self.peers.remove(token);
        self.prune(now);
    }
    // The caller persists this change only after validation and successful application.
    pub fn accept(&mut self, token: &str, n: u64, now: u64) -> Result<bool> {
        self.touch(token, now)?;
        let peer = self.peers.get_mut(token).ok_or("Session expired.")?;
        if n == 0 || n > peer.acknowledged + 1 {
            return Err("Unexpected command number.");
        }
        if n <= peer.acknowledged {
            return Ok(false);
        }
        peer.acknowledged = n;
        Ok(true)
    }
    pub fn playback(&mut self, command: &str, now: u64) -> Result<()> {
        self.reader.command(command, now)?;
        self.sequence += 1;
        Ok(())
    }
    pub fn state(&self, token: &str, now: u64) -> Value {
        let mut value = json!({"sequence":self.sequence,"revision":self.revision,
   "teleprompter":{"active":self.reader.active,"speed":self.reader.speed,"running":self.reader.running,"position":self.reader.position(now)}});
        if let Some(peer) = self.peers.get(token) {
            value["session"] = json!(token);
            value["ack"] = json!(peer.acknowledged);
            value["channel"] = json!(self.channel);
        }
        value
    }
    fn prune(&mut self, now: u64) {
        self.peers.retain(|_, peer| peer.until > now);
        if self.peers.is_empty() {
            self.reader = Reader::default();
            self.channel.clear();
        }
    }
}

impl Reader {
    fn position(&self, now: u64) -> f64 {
        let elapsed = if self.running {
            now.saturating_sub(self.updated_at)
        } else {
            0
        };
        self.position + elapsed as f64 * f64::from(self.speed) / 60.0
    }
    fn command(&mut self, command: &str, now: u64) -> Result<()> {
        if !self.active && command != "open" {
            return Err("Open the teleprompter first.");
        }
        let position = self.position(now);
        match command {
            "open" => self.active = true,
            "play" => self.running = true,
            "pause" => self.running = false,
            "faster" => self.speed = (self.speed + 20).min(300),
            "slower" => self.speed = (self.speed - 20).max(40),
            "restart" => self.running = true,
            "cancel" => {
                self.running = false;
                self.active = false;
            }
            _ => return Err("Unknown playback command."),
        }
        self.position = if matches!(command, "restart" | "cancel") {
            0.0
        } else {
            position
        };
        self.updated_at = now;
        Ok(())
    }
}

pub fn key(pad: &str, revision: u64) -> String {
    format!("{pad}_{}", revision % RETAIN)
}
