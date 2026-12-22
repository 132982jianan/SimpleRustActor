use crate::client_message::PlayerRequestHandler;
use crate::modules::gomoku::GomokuService;
use crate::modules::player::actor::PlayerActor;
use async_trait::async_trait;
use common::di::{Inject, Injectable};
use common::proto::proto::GomokuResignReq;

/*
 功能：处理五子棋认输请求。
 */
#[derive(Default, Injectable)]
pub struct GomokuResignHandler {
    // 五子棋领域服务：将认输请求转发至所在 Room 节点触发终局结算
    #[inject]
    gomoku_service: Inject<GomokuService>,
}

#[async_trait]
impl PlayerRequestHandler<GomokuResignReq> for GomokuResignHandler {
    async fn handle_request(
        &self,
        playerActor: &mut PlayerActor,
        gomokuResignRequest: GomokuResignReq,
    ) {
        self.gomoku_service
            .handle_resign(playerActor, gomokuResignRequest)
            .await;
    }
}
