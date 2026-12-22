use crate::client_message::PlayerRequestRegistry;
use crate::modules::event::{
    PlayerLoginAfterSyncEvent, PlayerLoginEvent, PlayerSyncModuleDataEvent,
};
use crate::modules::player::actor::{PlayerActor, PlayerActorState};
use crate::modules::player::PlayerService;
use crate::modules::rank::RankService;
use crate::modules::shop::ShopService;
use bson::DateTime as BsonDateTime;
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
    GamePushPlayerAsk, GomokuRoomPlayerOfflineAsk, GomokuRoomPlayerReconnectAsk, PlayerCheckDayAsk,
    PlayerClientMsgAsk, PlayerHeartbeatAsk, PlayerLoginAsk, PlayerLogoutAsk, PlayerSaveProfileAsk,
};
use common::redis::{RedisKey, RedisManager};
use common::rpc::Cluster;
use common::time::GameClock;
use std::collections::HashMap;
use tracing::{error, info, warn};

/*
 功能：玩家主档加载/建档、5分钟脏存盘、跨天刷新与断线重连管理器（对齐 SimpleKtActor PlayerActorManager）。
 */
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
    /// 加载或创建角色，绑定会话并检查是否需要恢复未结束的五子棋对局（对齐 KT PlayerActorManager.handleLogin）
    pub async fn handle_login(
        &self,
        playerActor: &mut PlayerActor,
        playerLoginAsk: PlayerLoginAsk,
        spawning: bool,
    ) -> Result<ActorAnswer, String> {
        // 1. 加载或首次创建玩家主档并初始化 PlayerActor 内存状态（已在线则仅更新会话绑定）
        let playerId = playerActor.id().player_id;
        let nowMillis = GameClock::global().now_millis();
        let currentDayKey = GameClock::global().day_key();
        let globalConfig = self.global_config.get();

        if spawning || playerActor.state().is_none() {
            let storedPlayer = Db::global()
                .db_player
                .find_by_id(playerId)
                .await
                .map_err(|error| format!("读取 DbPlayer 失败: {error}"))?;
            let isNewPlayer = storedPlayer.is_none();
            let dbPlayer = match storedPlayer {
                Some(mut existingPlayer) => {
                    existingPlayer.updated_at = BsonDateTime::from_millis(nowMillis);
                    existingPlayer
                }
                None => DbPlayer {
                    player_id: playerId,
                    account_id: playerLoginAsk.account_id.clone(),
                    sector_id: playerLoginAsk.sector_id,
                    nickname: playerLoginAsk.login_name.clone(),
                    avatar_id: 1,
                    frame_id: 1,
                    beans: globalConfig.init_beans,
                    score: globalConfig.init_score,
                    gomoku_stats: GomokuStats::default(),
                    shop_daily_purchased: HashMap::new(),
                    last_module_sync_day: currentDayKey.clone(),
                    created_at: BsonDateTime::from_millis(nowMillis),
                    updated_at: BsonDateTime::from_millis(nowMillis),
                },
            };

            let mut initialState = PlayerActorState {
                session_id: playerLoginAsk.session_id,
                player: dbPlayer,
                dirty: false,
                matching: false,
                room_id: 0,
                room_node_id: 0,
            };
            if isNewPlayer {
                Db::global()
                    .db_player
                    .replace(&initialState.player)
                    .await
                    .map_err(|error| format!("首次写入 DbPlayer 失败: {error}"))?;
                info!(
                    "首次建档并入库: playerId={}, nickname={}, beans={}, score={}",
                    playerId,
                    initialState.player.nickname,
                    initialState.player.beans,
                    initialState.player.score
                );
            }
            initialState.dirty = false;
            playerActor.set_state(initialState);
        } else if let Some(playerState) = playerActor.state_mut() {
            // 已在线的档案可能尚未存盘，重复进入区服时保留内存最新值并更新会话绑定
            playerState.session_id = playerLoginAsk.session_id;
            playerState.player.updated_at = BsonDateTime::from_millis(nowMillis);
        }

        let Some(playerState) = playerActor.state_mut() else {
            return Ok(ActorAnswer { ok: false });
        };

        // 2. 更新 Redis 在线索引、刷新双榜并向 Center 上报上线以查询未结束对局房间
        let selfGameNodeId = NodeContext::node_id().id();
        let _ = RedisManager::global()
            .hset(
                RedisKey::OnlinePlayerHash.key(),
                &playerId.to_string(),
                &selfGameNodeId.to_string(),
            )
            .await;
        self.rank_service
            .sync_player_ranks(&playerState.player)
            .await;

        let mut inRoom = false;
        let mut activeRoomId = 0i64;
        let mut activeRoomNodeId = 0i32;

        let onlineBrief = playerState.player.to_brief(true);
        let centerOnlineAnswer = Cluster::call_center(move |mut centerClient| async move {
            centerClient
                .player_online(Cluster::request(CenterPlayerOnlineAsk {
                    brief: Some(onlineBrief),
                    game_node_id: selfGameNodeId,
                }))
                .await
        })
        .await;

        if let Some(onlineAnswer) = centerOnlineAnswer {
            if onlineAnswer.in_room && onlineAnswer.room_id > 0 && onlineAnswer.room_node_id > 0 {
                inRoom = true;
                activeRoomId = onlineAnswer.room_id;
                activeRoomNodeId = onlineAnswer.room_node_id;
                playerState.room_id = activeRoomId;
                playerState.room_node_id = activeRoomNodeId;
                playerState.matching = false;
            }
        }

        if playerState.player.last_module_sync_day != currentDayKey {
            playerState.player.last_module_sync_day = currentDayKey.clone();
            playerState.mark_dirty();
        }

        // 3. 下发登录响应并依次发布登录三阶段领域事件同步外围模块数据
        let playerBrief = playerState.player.to_brief(true);
        self.player_service.post_to_client(
            playerState,
            &PlayerLoginResp {
                code: ErrorCode::ErrOk as i32,
                player: Some(playerBrief.clone()),
                sector_id: playerState.player.sector_id,
                server_time: GameClock::global().now_millis(),
            },
        );

        let _ = self
            .event_service
            .publish(
                &PlayerLoginEvent {
                    player_id: playerId,
                    session_id: playerLoginAsk.session_id,
                },
                true,
            )
            .await;
        let _ = self
            .event_service
            .publish(
                &PlayerSyncModuleDataEvent {
                    player_id: playerId,
                    session_id: playerLoginAsk.session_id,
                    day_key: currentDayKey,
                    shop_daily_purchased: playerState.player.shop_daily_purchased.clone(),
                },
                true,
            )
            .await;
        let _ = self
            .event_service
            .publish(
                &PlayerLoginAfterSyncEvent {
                    player_id: playerId,
                    session_id: playerLoginAsk.session_id,
                },
                true,
            )
            .await;

        // 4. 推送登录完成通知；若玩家仍在对局中则自动向 Room 节点发起重连恢复快照
        self.player_service.post_to_client(
            playerState,
            &PlayerLoginFinishPush {
                player_id: playerId,
                in_room: inRoom,
                room_id: activeRoomId,
            },
        );

        if inRoom && activeRoomNodeId > 0 {
            let reconnectAsk = GomokuRoomPlayerReconnectAsk {
                room_id: activeRoomId,
                player_id: playerId,
                new_game_node_id: selfGameNodeId,
                latest_brief: Some(playerBrief),
            };
            let reconnectAnswer =
                Cluster::call_gomoku_room(activeRoomNodeId, move |mut roomClient| async move {
                    roomClient
                        .player_reconnect(Cluster::request(reconnectAsk))
                        .await
                })
                .await;
            let reconnectOk = reconnectAnswer.map(|answer| answer.ok).unwrap_or(false);
            if reconnectOk {
                info!(
                    "登录自动重连五子棋对局成功: playerId={}, roomId={}, roomNode=room{}",
                    playerId, activeRoomId, activeRoomNodeId
                );
            } else {
                playerState.room_id = 0;
                playerState.room_node_id = 0;
            }
        }

        info!(
            "PlayerActor 登录完成: playerId={}, inRoom={}, roomId={}",
            playerId, inRoom, activeRoomId
        );
        Ok(ActorAnswer { ok: true })
    }

    /// 分发 Player 阶段的客户端上行请求
    pub async fn handle_client_msg(
        &self,
        playerActor: &mut PlayerActor,
        playerClientMessageAsk: PlayerClientMsgAsk,
    ) -> Result<ActorAnswer, String> {
        // 1. 校验消息所属会话是否与当前在线玩家绑定的会话一致
        let Some(playerState) = playerActor.state() else {
            return Ok(ActorAnswer { ok: false });
        };
        if playerState.session_id != playerClientMessageAsk.session_id {
            return Ok(ActorAnswer { ok: false });
        }

        // 2. 按协议号查找并分发至对应的 Player 阶段处理器
        if let Some(playerHandler) = self
            .request_registry
            .get_player(playerClientMessageAsk.msg_id)
        {
            let _ = playerHandler
                .dispatch(playerActor, &playerClientMessageAsk.body)
                .await;
            return Ok(ActorAnswer { ok: true });
        }
        warn!(
            "PlayerActor 收到未注册的客户端消息: playerId={}, msgId={}",
            playerActor.id().player_id,
            playerClientMessageAsk.msg_id
        );
        Ok(ActorAnswer { ok: false })
    }

    /// 转发 Center/Room 下行客户端推送消息至关联 SessionActor
    pub async fn handle_push(
        &self,
        playerActor: &mut PlayerActor,
        gamePushPlayerAsk: GamePushPlayerAsk,
    ) -> Result<GamePushPlayerAnswer, String> {
        // 1. 校验玩家状态与目标协议号，并将下行字节透传给当前绑定会话
        let Some(playerState) = playerActor.state() else {
            return Ok(GamePushPlayerAnswer { ok: false });
        };
        let Ok(messageId) = MsgId::try_from(gamePushPlayerAsk.msg_id) else {
            return Ok(GamePushPlayerAnswer { ok: false });
        };
        self.player_service
            .post_bytes_to_client(playerState, messageId, gamePushPlayerAsk.body);
        Ok(GamePushPlayerAnswer { ok: true })
    }

    /// 处理客户端心跳转发并触发业务日跨天检查
    pub async fn handle_heartbeat(
        &self,
        playerActor: &mut PlayerActor,
        _playerHeartbeatAsk: PlayerHeartbeatAsk,
    ) -> Result<ActorAnswer, String> {
        self.check_day_change(playerActor).await;
        Ok(ActorAnswer { ok: true })
    }

    /// 逻辑时钟变化后检查业务日并推送货架刷新
    pub async fn handle_check_day(
        &self,
        playerActor: &mut PlayerActor,
        _playerCheckDayAsk: PlayerCheckDayAsk,
    ) -> Result<ActorAnswer, String> {
        self.check_day_change(playerActor).await;
        Ok(ActorAnswer { ok: true })
    }

    async fn check_day_change(&self, playerActor: &mut PlayerActor) {
        // 1. 比对当前逻辑业务日与上次同步日期，未跨日则跳过
        let Some(playerState) = playerActor.state_mut() else {
            return;
        };
        let currentDayKey = GameClock::global().day_key();
        if playerState.player.last_module_sync_day == currentDayKey {
            return;
        }
        // 2. 更新同步日期并向客户端推送跨日通知与最新商城货架
        playerState.player.last_module_sync_day = currentDayKey;
        playerState.mark_dirty();

        self.player_service.post_to_client(
            playerState,
            &PlayerDayChangedPush {
                server_time: GameClock::global().now_millis(),
                player: Some(playerState.player.to_brief(true)),
            },
        );
        self.shop_service.push_shelf(playerState);
    }

    /// 检查脏标记并执行定时主档持久化
    pub async fn handle_save_profile(
        &self,
        playerActor: &mut PlayerActor,
        _playerSaveProfileAsk: PlayerSaveProfileAsk,
    ) -> Result<ActorAnswer, String> {
        // 1. 校验脏标记，未发生数据变更则跳过存盘，否则落盘写入 MongoDB
        let Some(playerState) = playerActor.state_mut() else {
            return Ok(ActorAnswer { ok: false });
        };
        if !playerState.dirty {
            return Ok(ActorAnswer { ok: true });
        }
        self.flush_player(playerState).await;
        Ok(ActorAnswer { ok: true })
    }

    /// 通知 Center 与 Room 玩家离线、处理排队退豆并强制落盘后关闭 PlayerActor（对齐 KT handleLogout）
    pub async fn handle_logout(
        &self,
        playerActor: &mut PlayerActor,
        playerLogoutAsk: PlayerLogoutAsk,
    ) -> Result<ActorAnswer, String> {
        // 1. 校验登出会话归属并同步通知 Center 玩家离线，若移出匹配队列则全额退还入场豆
        let Some(playerState) = playerActor.state_mut() else {
            playerActor.close();
            return Ok(ActorAnswer { ok: true });
        };
        if playerState.session_id != playerLogoutAsk.session_id {
            return Ok(ActorAnswer { ok: false });
        }

        let playerId = playerState.player.player_id;
        let selfGameNodeId = NodeContext::node_id().id();

        let centerOfflineAnswer = Cluster::call_center(move |mut centerClient| async move {
            centerClient
                .player_offline(Cluster::request(CenterPlayerOfflineAsk {
                    player_id: playerId,
                    game_node_id: selfGameNodeId,
                }))
                .await
        })
        .await;

        if centerOfflineAnswer
            .map(|answer| answer.removed_from_gomoku_match)
            .unwrap_or(false)
        {
            let roomConfig = self.room_config.get();
            playerState.player.beans += roomConfig.match_entry_fee;
            playerState.matching = false;
            playerState.mark_dirty();
            self.rank_service
                .sync_player_ranks(&playerState.player)
                .await;
            info!(
                "排队期断线确认移出队列，已全额退还入场豆: playerId={}, refund={}, beans={}",
                playerId, roomConfig.match_entry_fee, playerState.player.beans
            );
        }

        // 2. 若玩家正处于对局中，异步通知对应 Room 节点标记离线
        let activeRoomId = playerState.room_id;
        let activeRoomNodeId = playerState.room_node_id;
        if activeRoomId > 0 && activeRoomNodeId > 0 {
            Cluster::post_gomoku_room(activeRoomNodeId, move |mut roomClient| async move {
                roomClient
                    .player_offline(Cluster::request(GomokuRoomPlayerOfflineAsk {
                        room_id: activeRoomId,
                        player_id: playerId,
                    }))
                    .await
            });
        }

        // 3. 强制落盘玩家主档、清理 Redis 在线索引并关闭 PlayerActor
        self.flush_player(playerState).await;

        let _ = RedisManager::global()
            .hdel(RedisKey::OnlinePlayerHash.key(), &playerId.to_string())
            .await;

        info!("PlayerActor 下线保存完成: playerId={}", playerId);
        playerActor.close();
        Ok(ActorAnswer { ok: true })
    }

    /// 更新玩家主档时间戳并将内存状态持久化写入 MongoDB，成功后清除脏标记
    pub async fn flush_player(&self, playerState: &mut PlayerActorState) {
        playerState.player.updated_at = BsonDateTime::from_millis(GameClock::global().now_millis());
        if let Err(saveError) = Db::global().db_player.replace(&playerState.player).await {
            error!(
                "保存玩家主档 DbPlayer 失败: playerId={}, err={:?}",
                playerState.player.player_id, saveError
            );
        } else {
            playerState.dirty = false;
        }
    }
}
