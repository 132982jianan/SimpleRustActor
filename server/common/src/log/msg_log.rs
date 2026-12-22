use crate::log::current_origin;
use tracing::{info, warn};

const MAX_LOG_BODY_LEN: usize = 4096;

/// 结构化协议通信日志（client_msg / http_msg / rpc_msg / actor_msg）
pub struct MsgLog;

impl MsgLog {
    pub fn truncate(text: &str) -> String {
        if text.chars().count() <= MAX_LOG_BODY_LEN {
            text.to_string()
        } else {
            let truncated: String = text.chars().take(MAX_LOG_BODY_LEN).collect();
            format!("{truncated}...(truncated)")
        }
    }

    pub fn client_in(session_id: i64, msg_name: &str, body_summary: &str) {
        info!(
            target: "client_msg",
            "[CLIENT-IN] origin={} session={} msg={} body={}",
            current_origin(),
            session_id,
            msg_name,
            Self::truncate(body_summary)
        );
    }

    pub fn client_out(session_id: i64, msg_name: &str, body_summary: &str) {
        info!(
            target: "client_msg",
            "[CLIENT-OUT] origin={} session={} msg={} body={}",
            current_origin(),
            session_id,
            msg_name,
            Self::truncate(body_summary)
        );
    }

    pub fn http(method: &str, path: &str, status: u16, cost_ms: u128, body: &str) {
        info!(
            target: "http_msg",
            "[HTTP] origin={} {} {} status={} cost={}ms body={}",
            current_origin(),
            method,
            path,
            status,
            cost_ms,
            Self::truncate(body)
        );
    }

    pub fn http_err(method: &str, path: &str, status: u16, cost_ms: u128, err: &str) {
        warn!(
            target: "http_msg",
            "[HTTP-ERR] origin={} {} {} status={} cost={}ms err={}",
            current_origin(),
            method,
            path,
            status,
            cost_ms,
            Self::truncate(err)
        );
    }

    pub fn rpc(direction: &str, method: &str, source: &str, cost_ms: u128, status: &str) {
        info!(
            target: "rpc_msg",
            "[RPC-{}] origin={} source={} method={} cost={}ms status={}",
            direction,
            current_origin(),
            source,
            method,
            cost_ms,
            status
        );
    }

    pub fn actor(actor_desc: &str, msg_name: &str, cost_ms: u128, ok: bool) {
        info!(
            target: "actor_msg",
            "[ACTOR] origin={} actor={} msg={} cost={}ms ok={}",
            current_origin(),
            actor_desc,
            msg_name,
            cost_ms,
            ok
        );
    }
}
