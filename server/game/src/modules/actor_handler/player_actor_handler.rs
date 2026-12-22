use crate::modules::gomoku::manager::{GomokuMatchManager, GomokuSettleManager};
use crate::modules::player::actor::{PlayerActorId, PlayerActorState};
use crate::modules::player::manager::PlayerManager;
use common::actor::ActorManager;
use common::{actor_fn, actor_spawn_fn};
use common::di::{Inject, Injectable};
use common::service::ActorHandler;

/*
 功能：PlayerActor 的消息注册入口。
 */
#[derive(Default, Injectable)]
pub struct PlayerActorHandler {
    // 玩家核心管理器：处理角色登录建档、协议分发、跨天刷新、定时存盘与下线清理
    #[inject]
    player_manager: Inject<PlayerManager>,
    // 五子棋匹配管理器：处理 Center 回调的匹配成局与房间绑定通知
    #[inject]
    gomoku_match_manager: Inject<GomokuMatchManager>,
    // 五子棋结算管理器：处理 Room 回调的在线终局资产结算与排行榜同步
    #[inject]
    gomoku_settle_manager: Inject<GomokuSettleManager>,
}

impl ActorHandler for PlayerActorHandler {
    fn name(&self) -> &'static str {
        "PlayerActorHandler"
    }

    fn register_handlers(&self, manager: &ActorManager) {
        let binder = manager.serve::<PlayerActorId, PlayerActorState>();

        /*******************玩家请求*******************/

        //功能：（Game.AccountActor -> Game.PlayerActor）分发角色阶段全部客户端业务请求（商城/排行榜/房聊/五子棋）。
        binder.proto_request(actor_fn!(self.player_manager, handle_client_msg));

        /*******************非玩家请求*******************/

        //功能：（Game.AccountActor -> Game.PlayerActor）执行角色建档/加载、事件同步与未结束五子棋房间自动重连。
        binder.proto_request_spawn(actor_spawn_fn!(self.player_manager, handle_login));

        //功能：（Game.AccountActor -> Game.PlayerActor）执行玩家登出、排队断线退豆与强制落盘。
        binder.proto_request(actor_fn!(self.player_manager, handle_logout));

        //功能：（Game.GameRpcImpl -> Game.PlayerActor）转发 Center/Room 下行客户端推送消息至关联 SessionActor。
        binder.proto_request(actor_fn!(self.player_manager, handle_push));

        //功能：（Game.AccountActor -> Game.PlayerActor）处理客户端心跳转发并触发业务日跨天检查。
        binder.proto_request(actor_fn!(self.player_manager, handle_heartbeat));

        //功能：（Game.PlayerService.GameTimeListener -> Game.PlayerActor）逻辑时钟变化后检查业务日期并推送货架刷新。
        binder.proto_request(actor_fn!(self.player_manager, handle_check_day));

        //功能：（Game.PlayerService 5分钟定时任务 -> Game.PlayerActor）检查脏标记并持久化玩家主档（不拉起离线 Actor）。
        binder.proto_request(actor_fn!(self.player_manager, handle_save_profile));

        //功能：（Center.GomokuMatchActor -> Game.PlayerActor）绑定匹配成功的五子棋房间路由并下发匹配成功推送。
        binder.proto_request(actor_fn!(self.gomoku_match_manager, handle_match_success));

        //功能：（Room.GomokuRoomActor -> Game.PlayerActor）执行在线玩家五子棋终局积分/战绩结算、存盘并刷新双榜。
        binder.proto_request(actor_fn!(self.gomoku_settle_manager, handle_online_settle));
    }
}
