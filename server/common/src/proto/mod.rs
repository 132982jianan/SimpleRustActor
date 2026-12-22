pub mod proto {
    tonic::include_proto!("proto");
}

pub mod rpc {
    tonic::include_proto!("rpc");
}

/// gRPC 反射描述符集合（由 build.rs 编译生成）
pub const FILE_DESCRIPTOR_SET: &[u8] = tonic::include_file_descriptor_set!("descriptor");

use prost::Message;

/// 客户端上行请求强类型映射 Trait：编译期将每个 `XxxReq` 绑定到唯一的奇数 `MsgId`
pub trait ClientRequest: Message + Default + 'static {
    const MSG_ID: proto::MsgId;
}

/// 客户端下行消息强类型映射 Trait：编译期将每个 `XxxResp` / `XxxPush` 绑定到唯一的偶数 `MsgId`
/// （参考 SimpleKtActor ClientMsgProtocol.resolveOutboundMsgId，发送消息无需手工传 MsgId）
pub trait ClientMessage: Message + Sized {
    const MSG_ID: proto::MsgId;
}

macro_rules! impl_client_request {
    ($($requestType:ty => $messageId:ident),* $(,)?) => {
        $(
            impl ClientRequest for $requestType {
                const MSG_ID: proto::MsgId = proto::MsgId::$messageId;
            }
        )*
    };
}

macro_rules! impl_client_message {
    ($($messageType:ty => $messageId:ident),* $(,)?) => {
        $(
            impl ClientMessage for $messageType {
                const MSG_ID: proto::MsgId = proto::MsgId::$messageId;
            }
        )*
    };
}

impl_client_request!(
    proto::HeartBeatReq => MsgHeartBeatReq,
    proto::AccountLoginReq => MsgAccountLoginReq,
    proto::SectorListReq => MsgSectorListReq,
    proto::PlayerLoginReq => MsgPlayerLoginReq,
    proto::GomokuMatchStartReq => MsgGomokuMatchStartReq,
    proto::GomokuMatchCancelReq => MsgGomokuMatchCancelReq,
    proto::GomokuMoveReq => MsgGomokuMoveReq,
    proto::GomokuResignReq => MsgGomokuResignReq,
    proto::GomokuDrawOfferReq => MsgGomokuDrawOfferReq,
    proto::GomokuDrawRespondReq => MsgGomokuDrawRespondReq,
    proto::ChatSendReq => MsgChatSendReq,
    proto::ChatHistoryReq => MsgChatHistoryReq,
    proto::RankListReq => MsgRankListReq,
    proto::ShopListReq => MsgShopListReq,
    proto::ShopBuyReq => MsgShopBuyReq,
    proto::GomokuReplayListReq => MsgGomokuReplayListReq,
    proto::GomokuReplayPlayReq => MsgGomokuReplayPlayReq,
);

impl_client_message!(
    proto::HeartBeatResp => MsgHeartBeatResp,
    proto::AccountLoginResp => MsgAccountLoginResp,
    proto::SectorListResp => MsgSectorListResp,
    proto::PlayerLoginResp => MsgPlayerLoginResp,
    proto::AccountFailPush => MsgAccountFailPush,
    proto::AccountLogoutPush => MsgAccountLogoutPush,
    proto::PlayerLoginFinishPush => MsgPlayerLoginFinishPush,
    proto::PlayerInfoPush => MsgPlayerInfoPush,
    proto::GameTimeSyncPush => MsgGameTimeSyncPush,
    proto::PlayerDayChangedPush => MsgPlayerDayChangedPush,
    proto::GomokuMatchStartResp => MsgGomokuMatchStartResp,
    proto::GomokuMatchCancelResp => MsgGomokuMatchCancelResp,
    proto::GomokuMatchSuccessPush => MsgGomokuMatchSuccessPush,
    proto::GomokuMoveResp => MsgGomokuMoveResp,
    proto::GomokuResignResp => MsgGomokuResignResp,
    proto::GomokuDrawOfferResp => MsgGomokuDrawOfferResp,
    proto::GomokuDrawRespondResp => MsgGomokuDrawRespondResp,
    proto::GomokuRoomSnapshotPush => MsgGomokuRoomSnapshotPush,
    proto::GomokuMovePush => MsgGomokuMovePush,
    proto::GomokuDrawOfferPush => MsgGomokuDrawOfferPush,
    proto::GomokuDrawResultPush => MsgGomokuDrawResultPush,
    proto::GomokuGameOverPush => MsgGomokuGameOverPush,
    proto::GomokuPlayerStatusPush => MsgGomokuPlayerStatusPush,
    proto::ChatSendResp => MsgChatSendResp,
    proto::ChatHistoryResp => MsgChatHistoryResp,
    proto::ChatMessagePush => MsgChatMessagePush,
    proto::RankListResp => MsgRankListResp,
    proto::ShopListResp => MsgShopListResp,
    proto::ShopBuyResp => MsgShopBuyResp,
    proto::ShopShelfPush => MsgShopShelfPush,
    proto::GomokuReplayListResp => MsgGomokuReplayListResp,
    proto::GomokuReplayPlayResp => MsgGomokuReplayPlayResp,
);

/// 客户端消息封装编解码辅助工具
pub struct ClientMsgProtocol;

impl ClientMsgProtocol {
    /// 编码强类型客户端下行消息（自动推导 MsgId）
    pub fn encode_message<M: ClientMessage>(message: &M) -> Vec<u8> {
        Self::encode_packet(M::MSG_ID, message)
    }

    pub fn encode_packet<M: Message>(messageId: proto::MsgId, message: &M) -> Vec<u8> {
        let clientMessage = proto::ClientMsg {
            msg_id: messageId as i32,
            body: message.encode_to_vec(),
        };
        clientMessage.encode_to_vec()
    }

    pub fn encode_raw(messageId: proto::MsgId, bodyBytes: Vec<u8>) -> Vec<u8> {
        let clientMessage = proto::ClientMsg {
            msg_id: messageId as i32,
            body: bodyBytes,
        };
        clientMessage.encode_to_vec()
    }

    pub fn decode_packet(packetBytes: &[u8]) -> Result<proto::ClientMsg, prost::DecodeError> {
        proto::ClientMsg::decode(packetBytes)
    }

    /// 列出全部客户端奇数请求 MsgId，供 Game 启动期防漏校验
    pub fn all_request_msg_ids() -> &'static [proto::MsgId] {
        &[
            proto::MsgId::MsgHeartBeatReq,
            proto::MsgId::MsgAccountLoginReq,
            proto::MsgId::MsgSectorListReq,
            proto::MsgId::MsgPlayerLoginReq,
            proto::MsgId::MsgGomokuMatchStartReq,
            proto::MsgId::MsgGomokuMatchCancelReq,
            proto::MsgId::MsgGomokuMoveReq,
            proto::MsgId::MsgGomokuResignReq,
            proto::MsgId::MsgGomokuDrawOfferReq,
            proto::MsgId::MsgGomokuDrawRespondReq,
            proto::MsgId::MsgChatSendReq,
            proto::MsgId::MsgChatHistoryReq,
            proto::MsgId::MsgRankListReq,
            proto::MsgId::MsgShopListReq,
            proto::MsgId::MsgShopBuyReq,
            proto::MsgId::MsgGomokuReplayListReq,
            proto::MsgId::MsgGomokuReplayPlayReq,
        ]
    }
}
