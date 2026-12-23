use crate::log::current_origin;
use tracing::{info, warn};

const MAX_LOG_BODY_LEN: usize = 4096;

/// 结构化协议通信日志（client_msg / http_msg / rpc_msg / actor_msg）
pub struct MsgLog;

impl MsgLog {
    pub fn truncate(contentText: &str) -> String {
        if contentText.chars().count() <= MAX_LOG_BODY_LEN {
            contentText.to_string()
        } else {
            let truncatedText: String = contentText.chars().take(MAX_LOG_BODY_LEN).collect();
            format!("{truncatedText}...(truncated)")
        }
    }

    pub fn client_in(sessionId: i64, messageName: &str, bodySummary: &str) {
        info!(
            target: "client_msg",
            "[CLIENT-IN] origin={} session={} msg={} body={}",
            current_origin(),
            sessionId,
            messageName,
            Self::truncate(bodySummary)
        );
    }

    pub fn client_out(sessionId: i64, messageName: &str, bodySummary: &str) {
        info!(
            target: "client_msg",
            "[CLIENT-OUT] origin={} session={} msg={} body={}",
            current_origin(),
            sessionId,
            messageName,
            Self::truncate(bodySummary)
        );
    }

    pub fn http(
        httpMethod: &str,
        requestPath: &str,
        statusCode: u16,
        costMillis: u128,
        requestBodyText: &str,
        responseBodyText: &str,
    ) {
        info!(
            target: "http_msg",
            "[HTTP] origin={} {} {} status={} cost={}ms req={} resp={}",
            current_origin(),
            httpMethod,
            requestPath,
            statusCode,
            costMillis,
            Self::truncate(requestBodyText),
            Self::truncate(responseBodyText)
        );
    }

    pub fn http_err(
        httpMethod: &str,
        requestPath: &str,
        statusCode: u16,
        costMillis: u128,
        requestBodyText: &str,
        errorText: &str,
    ) {
        warn!(
            target: "http_msg",
            "[HTTP-ERR] origin={} {} {} status={} cost={}ms req={} err={}",
            current_origin(),
            httpMethod,
            requestPath,
            statusCode,
            costMillis,
            Self::truncate(requestBodyText),
            Self::truncate(errorText)
        );
    }

    pub fn rpc(
        direction: &str,
        methodPath: &str,
        sourceOrigin: &str,
        costMillis: u128,
        statusText: &str,
    ) {
        info!(
            target: "rpc_msg",
            "[RPC-{}] origin={} source={} method={} cost={}ms status={}",
            direction,
            current_origin(),
            sourceOrigin,
            methodPath,
            costMillis,
            statusText
        );
    }

    pub fn actor(actorDescription: &str, messageName: &str, costMillis: u128, success: bool) {
        info!(
            target: "actor_msg",
            "[ACTOR] origin={} actor={} msg={} cost={}ms ok={}",
            current_origin(),
            actorDescription,
            messageName,
            costMillis,
            success
        );
    }
}
