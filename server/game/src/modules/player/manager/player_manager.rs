use crate::client_message::PlayerRequestRegistry;
use crate::modules::event::{
    PlayerLoginAfterSyncEvent, PlayerLoginEvent, PlayerSyncModuleDataEvent,
};
use crate::modules::player::actor::{PlayerActor, PlayerActorState};
use crate::modules::player::PlayerService;
use crate::modules::rank::RankService;
use crate::modules::shop::ShopService;
use bson::{Bson, DateTime as BsonDateTime};
use common::context::NodeContext;
use common::db::model::GomokuStats;
use common::db::DbPlayer;
use common::di::{Inject, Injectable};
use common::modules::config::GlobalConfigModule;
use common::modules::event::EventService;
use common::modules::room::RoomConfigModule;
use common::mongo::Db;
use common::proto::proto::{
    ErrorCode, MsgId, PlayerDayChangedPush, PlayerLoginFinishPush, PlayerLoginResp,
};
use common::proto::rpc::{
    ActorAnswer, CenterPlayerOfflineAsk, CenterPlayerOnlineAsk, GamePushPlayerAnswer,
    GamePushPlayerAsk, GomokuRoomPlayerReconnectAsk, PlayerCheckDayAsk, PlayerClientMsgAsk,
    PlayerHeartbeatAsk, PlayerLoginAsk, PlayerLogoutAsk, PlayerSaveProfileAsk,
};
use common::redis::{RedisKey, RedisManager};
use common::rpc::Cluster;
use common::time::GameClock;
use std::collections::HashMap;
use tracing::{error, info, warn};

/// 玩家主档加载/建档、5分钟脏存盘、跨天刷新与断线重连管理器（通过 #[inject] 自动注入依赖）
#[derive(Default, Injectable)]
pub struct PlayerManager {
    // 玩家领域服务：用于向玩家客户端发送登录响应、跨天推送与透传 Room 下行消息
    #[inject]
    player_service: Inject<PlayerService>,
    // 全局配置模块：新角色建档时读取初始豆子与初始积分配置
    #[inject]
    global_config: Inject<GlobalConfigModule>,
    // 房间配置模块：角色登出取消排队时读取入场豆退还金额
    #[inject]
    room_config: Inject<RoomConfigModule>,
    // 领域事件总线：登录时发布 PlayerLogin / PlayerSyncModuleData / PlayerLoginAfterSync 事件
    #[inject]
    event_service: Inject<EventService>,
    // 玩家请求注册表：按 MsgId 分发 Player 阶段的客户端业务协议
    #[inject]
    request_registry: Inject<PlayerRequestRegistry>,
    // 排行榜领域服务：登录建档与退豆存盘时同步更新积分榜与豆子榜
    #[inject]
    rank_service: Inject<RankService>,
    // 商城领域服务：跨业务日刷新时主动推送最新商城货架与今日额度
    #[inject]
    shop_service: Inject<ShopService>,
}

impl PlayerManager {
    pub async fn handle_login(
        &self,
        ctx: &mut PlayerActor,
        ask: PlayerLoginAsk,
        _spawning: bool,
    ) -> Result<ActorAnswer, String> {
        let player_id = ctx.id().0;
        let now_ms = GameClock::global().now_millis();
        let day_key = GameClock::global().day_key();
        let global_cfg = self.global_config.get();

        let player = match Db::global()
            .db_player
            .find_by_id(player_id)
            .await
            .map_err(|e| format!("读取 DbPlayer 失败: {e}"))?
        {
            Some(existing) => existing,
            None => {
                let new_player = DbPlayer {
                    player_id,
                    account_id: ask.account_id.clone(),
                    sector_id: ask.sector_id,
                    nickname: ask.login_name.clone(),
                    avatar_id: 1,
                    frame_id: 1,
                    beans: global_cfg.init_beans,
                    score: global_cfg.init_score,
                    gomoku_stats: GomokuStats::default(),
                    shop_daily_purchased: HashMap::new(),
                    last_module_sync_day: day_key.clone(),
                    created_at: BsonDateTime::from_millis(now_ms),
                    updated_at: BsonDateTime::from_millis(now_ms),
                };
                Db::global()
                    .db_player
                    .replace(&new_player)
                    .await
                    .map_err(|e| format!("首次写入 DbPlayer 失败: {e}"))?;
                let _ = Db::global()
                    .db_account
                    .set_once(ask.account_id.clone(), "playerId", Bson::Int64(player_id))
                    .await;
                info!(
                    "首次建档并入库: playerId={}, nickname={}, beans={}, score={}",
                    player_id, new_player.nickname, new_player.beans, new_player.score
                );
                new_player
            }
        };

        let mut state = PlayerActorState {
            session_id: ask.session_id,
            player,
            dirty: false,
            matching: false,
            room_id: 0,
            room_node_id: 0,
        };

        if state.player.last_module_sync_day != day_key {
            state.player.last_module_sync_day = day_key.clone();
            state.mark_dirty();
        }

        let self_game_id = NodeContext::node_id().id();
        let _ = RedisManager::global()
            .hset(
                RedisKey::OnlinePlayerHash.key(),
                &player_id.to_string(),
                &self_game_id.to_string(),
            )
            .await;
        self.rank_service.sync_player_ranks(&state.player).await;

        self.player_service.post_to_client(
            &state,
            &PlayerLoginResp {
                code: ErrorCode::ErrOk as i32,
                player: Some(state.player.to_brief(true)),
                sector_id: state.player.sector_id,
                server_time: GameClock::global().now_millis(),
            },
        );

        let _ = self
            .event_service
            .publish(
                &PlayerLoginEvent {
                    player_id,
                    session_id: ask.session_id,
                },
                true,
            )
            .await;
        let _ = self
            .event_service
            .publish(
                &PlayerSyncModuleDataEvent {
                    player_id,
                    session_id: ask.session_id,
                    day_key: day_key.clone(),
                    shop_daily_purchased: state.player.shop_daily_purchased.clone(),
                },
                true,
            )
            .await;
        let _ = self
            .event_service
            .publish(
                &PlayerLoginAfterSyncEvent {
                    player_id,
                    session_id: ask.session_id,
                },
                true,
            )
            .await;

        let brief = state.player.to_brief(true);
        let online_ans = Cluster::call_center(move |mut c| async move {
            c.player_online(Cluster::request(CenterPlayerOnlineAsk {
                brief: Some(brief),
                game_node_id: self_game_id,
            }))
            .await
        })
        .await;

        let mut in_room = false;
        let mut room_id = 0i64;
        if let Some(ans) = online_ans {
            if ans.in_room && ans.room_id > 0 && ans.room_node_id > 0 {
                let reconnect_ask = GomokuRoomPlayerReconnectAsk {
                    room_id: ans.room_id,
                    player_id,
                    new_game_node_id: self_game_id,
                    latest_brief: Some(state.player.to_brief(true)),
                };
                let reconnect_ans =
                    Cluster::call_gomoku_room(ans.room_node_id, move |mut c| async move {
                        c.player_reconnect(Cluster::request(reconnect_ask)).await
                    })
                    .await;
                if reconnect_ans.map(|r| r.ok).unwrap_or(false) {
                    state.room_id = ans.room_id;
                    state.room_node_id = ans.room_node_id;
                    in_room = true;
                    room_id = ans.room_id;
                    info!(
                        "登录自动重连五子棋对局成功: playerId={}, roomId={}, roomNode=room{}",
                        player_id, ans.room_id, ans.room_node_id
                    );
                }
            }
        }

        self.player_service.post_to_client(
            &state,
            &PlayerLoginFinishPush {
                player_id,
                in_room,
                room_id,
            },
        );

        ctx.set_state(state);
        Ok(ActorAnswer { ok: true })
    }

    pub async fn handle_client_msg(
        &self,
        ctx: &mut PlayerActor,
        ask: PlayerClientMsgAsk,
    ) -> Result<ActorAnswer, String> {
        let Some(state) = ctx.state() else {
            return Ok(ActorAnswer { ok: false });
        };
        if state.session_id != ask.session_id {
            return Ok(ActorAnswer { ok: false });
        }

        if let Some(handler) = self.request_registry.get_player(ask.msg_id) {
            handler.dispatch(ctx, &ask.body).await;
            return Ok(ActorAnswer { ok: true });
        }
        warn!(
            "PlayerActor 收到未注册的客户端消息: playerId={}, msgId={}",
            ctx.id().0,
            ask.msg_id
        );
        Ok(ActorAnswer { ok: false })
    }

    pub async fn handle_push(
        &self,
        ctx: &mut PlayerActor,
        ask: GamePushPlayerAsk,
    ) -> Result<GamePushPlayerAnswer, String> {
        let Some(state) = ctx.state() else {
            return Ok(GamePushPlayerAnswer { ok: false });
        };
        let Ok(msg_id) = MsgId::try_from(ask.msg_id) else {
            return Ok(GamePushPlayerAnswer { ok: false });
        };
        self.player_service
            .post_bytes_to_client(state, msg_id, ask.body);
        Ok(GamePushPlayerAnswer { ok: true })
    }

    pub async fn handle_heartbeat(
        &self,
        ctx: &mut PlayerActor,
        _ask: PlayerHeartbeatAsk,
    ) -> Result<ActorAnswer, String> {
        self.check_day_change(ctx).await;
        Ok(ActorAnswer { ok: true })
    }

    pub async fn handle_check_day(
        &self,
        ctx: &mut PlayerActor,
        _ask: PlayerCheckDayAsk,
    ) -> Result<ActorAnswer, String> {
        self.check_day_change(ctx).await;
        Ok(ActorAnswer { ok: true })
    }

    async fn check_day_change(&self, ctx: &mut PlayerActor) {
        let Some(state) = ctx.state_mut() else {
            return;
        };
        let cur_day = GameClock::global().day_key();
        if state.player.last_module_sync_day == cur_day {
            return;
        }
        state.player.last_module_sync_day = cur_day.clone();
        state.mark_dirty();

        self.player_service.post_to_client(
            state,
            &PlayerDayChangedPush {
                server_time: GameClock::global().now_millis(),
                player: Some(state.player.to_brief(true)),
            },
        );
        self.shop_service.push_shelf(state);
    }

    pub async fn handle_save_profile(
        &self,
        ctx: &mut PlayerActor,
        _ask: PlayerSaveProfileAsk,
    ) -> Result<ActorAnswer, String> {
        let Some(state) = ctx.state_mut() else {
            return Ok(ActorAnswer { ok: false });
        };
        if !state.dirty {
            return Ok(ActorAnswer { ok: true });
        }
        Self::flush_player(state).await;
        Ok(ActorAnswer { ok: true })
    }

    pub async fn handle_logout(
        &self,
        ctx: &mut PlayerActor,
        ask: PlayerLogoutAsk,
    ) -> Result<ActorAnswer, String> {
        let Some(state) = ctx.state_mut() else {
            ctx.close();
            return Ok(ActorAnswer { ok: true });
        };
        if state.session_id != ask.session_id {
            return Ok(ActorAnswer { ok: false });
        }

        let player_id = state.player.player_id;
        let self_game_id = NodeContext::node_id().id();

        let offline_ans = Cluster::call_center(move |mut c| async move {
            c.player_offline(Cluster::request(CenterPlayerOfflineAsk {
                player_id,
                game_node_id: self_game_id,
            }))
            .await
        })
        .await;

        if offline_ans
            .map(|a| a.removed_from_gomoku_match)
            .unwrap_or(false)
        {
            let room_cfg = self.room_config.get();
            state.player.beans += room_cfg.match_entry_fee;
            state.matching = false;
            state.mark_dirty();
            self.rank_service.sync_player_ranks(&state.player).await;
            info!(
                "排队期断线确认移出队列，已全额退还入场豆: playerId={}, refund={}, beans={}",
                player_id, room_cfg.match_entry_fee, state.player.beans
            );
        }

        Self::flush_player(state).await;

        let _ = RedisManager::global()
            .hdel(RedisKey::OnlinePlayerHash.key(), &player_id.to_string())
            .await;

        info!("玩家登出完成并强制落盘: playerId={}", player_id);
        ctx.close();
        Ok(ActorAnswer { ok: true })
    }

    pub async fn flush_player(state: &mut PlayerActorState) {
        state.player.updated_at = BsonDateTime::from_millis(GameClock::global().now_millis());
        if let Err(err) = Db::global().db_player.replace(&state.player).await {
            error!(
                "保存玩家主档 DbPlayer 失败: playerId={}, err={:?}",
                state.player.player_id, err
            );
        } else {
            state.dirty = false;
        }
    }
}
