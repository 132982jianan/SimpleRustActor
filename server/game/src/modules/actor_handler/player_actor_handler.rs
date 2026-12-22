use crate::modules::gomoku::GomokuService;
use crate::modules::player::actor::{PlayerActorId, PlayerActorState};
use crate::modules::player::PlayerService;
use common::actor::ActorManager;
use common::di::{Inject, Injectable};
use common::service::ActorHandler;
use common::{actor_fn, actor_spawn_fn};

/*
 功能：PlayerActor 的消息注册入口（对齐 SimpleKtActor PlayerActorHandler）。
 */
#[derive(Default, Injectable)]
pub struct PlayerActorHandler {
    // 玩家领域服务：承接角色登录、协议分发、下行推送、跨天刷新、定时存盘与下线清理
    #[inject]
    player_service: Inject<PlayerService>,
    // 五子棋领域服务：承接匹配成功绑定与在线终局结算回调
    #[inject]
    gomoku_service: Inject<GomokuService>,
}

impl ActorHandler for PlayerActorHandler {
    fn name(&self) -> &'static str {
        "PlayerActorHandler"
    }

    fn register_handlers(&self, actorManager: &ActorManager) {
        let actorBinder = actorManager.serve::<PlayerActorId, PlayerActorState>();

        /*******************玩家请求*******************/

        //功能：（Game.AccountActor -> Game.PlayerActor）执行角色建档/加载、事件同步与未结束五子棋房间自动重连。
        actorBinder.proto_request_spawn(actor_spawn_fn!(self.player_service, handle_login));

        //功能：（Game.AccountActor -> Game.PlayerActor）分发角色阶段全部客户端业务请求（商城/排行榜/房聊/五子棋）。
        actorBinder.proto_request(actor_fn!(self.player_service, handle_client_msg));

        /*******************非玩家请求*******************/

        //功能：（Game.PlayerService.GameTimeListener -> Game.PlayerActor）逻辑时钟变化后检查业务日期并推送货架刷新。
        actorBinder.proto_request(actor_fn!(self.player_service, handle_check_day));

        //功能：（Game.AccountActor -> Game.PlayerActor）处理客户端心跳转发并触发业务日跨天检查。
        actorBinder.proto_request(actor_fn!(self.player_service, handle_heartbeat));

        //功能：（Game.PlayerService 5分钟定时任务 -> Game.PlayerActor）检查脏标记并持久化玩家主档（不拉起离线 Actor）。
        actorBinder.proto_request(actor_fn!(self.player_service, handle_save_profile));

        //功能：（Game.AccountActor -> Game.PlayerActor）执行玩家登出、排队断线退豆与强制落盘。
        actorBinder.proto_request(actor_fn!(self.player_service, handle_logout));

        //功能：（Game.GameRpcImpl -> Game.PlayerActor）转发 Center/Room 下行客户端推送消息至关联 SessionActor。
        actorBinder.proto_request(actor_fn!(self.player_service, handle_push));

        //功能：（Center.GomokuMatchActor -> Game.PlayerActor）绑定匹配成功的五子棋房间路由并下发匹配成功推送。
        actorBinder.proto_request(actor_fn!(self.gomoku_service, handle_match_success));

        //功能：（Room.GomokuRoomActor -> Game.PlayerActor）执行在线玩家五子棋终局积分/战绩结算、存盘并刷新双榜。
        actorBinder.proto_request(actor_fn!(self.gomoku_service, handle_online_settle));
    }
}
