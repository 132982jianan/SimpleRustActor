use crate::modules::player::actor::PlayerActor;
use crate::modules::player::manager::PlayerManager;
use crate::modules::player::PlayerService;
use crate::modules::rank::RankService;
use bson::DateTime as BsonDateTime;
use common::di::{Inject, Injectable};
use common::mongo::Db;
use common::proto::rpc::{GameGomokuSettleAnswer, GameGomokuSettleAsk};
use common::time::GameClock;
use tracing::info;

/*
 功能：五子棋终局结算管理器（在线走 PlayerActor 邮箱；离线直接原子落库并刷新 Redis 排行榜）。
 */
#[derive(Default, Injectable)]
pub struct GomokuSettleManager {
    // 玩家领域服务：终局结算后向在线玩家推送最新豆子、积分与战绩
    #[inject]
    player_service: Inject<PlayerService>,
    // 排行榜领域服务：终局结算后立即同步玩家积分榜与豆子榜排名
    #[inject]
    rank_service: Inject<RankService>,
}

impl GomokuSettleManager {
    pub async fn handle_online_settle(
        &self,
        playerActor: &mut PlayerActor,
        gomokuSettleAsk: GameGomokuSettleAsk,
    ) -> Result<GameGomokuSettleAnswer, String> {
        let Some(playerState) = playerActor.state_mut() else {
            return Ok(GameGomokuSettleAnswer {
                ok: false,
                new_beans: 0,
                new_score: 0,
            });
        };

        playerState.player.beans = (playerState.player.beans + gomokuSettleAsk.beans_delta).max(0);
        playerState.player.score = (playerState.player.score + gomokuSettleAsk.score_delta).max(0);
        match gomokuSettleAsk.outcome {
            1 => playerState.player.gomoku_stats.wins += 1,
            2 => playerState.player.gomoku_stats.losses += 1,
            _ => playerState.player.gomoku_stats.draws += 1,
        }
        if playerState.room_id == gomokuSettleAsk.room_id {
            playerState.room_id = 0;
            playerState.room_node_id = 0;
        }
        playerState.matching = false;
        playerState.mark_dirty();

        PlayerManager::flush_player(playerState).await;
        self.rank_service
            .sync_player_ranks(&playerState.player)
            .await;
        self.player_service.post_player_info_sync(playerState);

        info!(
            "在线五子棋终局结算完成: playerId={}, roomId={}, outcome={}, beans={}, score={}",
            playerState.player.player_id,
            gomokuSettleAsk.room_id,
            gomokuSettleAsk.outcome,
            playerState.player.beans,
            playerState.player.score
        );
        Ok(GameGomokuSettleAnswer {
            ok: true,
            new_beans: playerState.player.beans,
            new_score: playerState.player.score,
        })
    }

    pub async fn settle_offline(
        &self,
        gomokuSettleAsk: &GameGomokuSettleAsk,
    ) -> GameGomokuSettleAnswer {
        let Ok(Some(mut dbPlayer)) = Db::global()
            .db_player
            .find_by_id(gomokuSettleAsk.player_id)
            .await
        else {
            return GameGomokuSettleAnswer {
                ok: false,
                new_beans: 0,
                new_score: 0,
            };
        };

        dbPlayer.beans = (dbPlayer.beans + gomokuSettleAsk.beans_delta).max(0);
        dbPlayer.score = (dbPlayer.score + gomokuSettleAsk.score_delta).max(0);
        match gomokuSettleAsk.outcome {
            1 => dbPlayer.gomoku_stats.wins += 1,
            2 => dbPlayer.gomoku_stats.losses += 1,
            _ => dbPlayer.gomoku_stats.draws += 1,
        }
        dbPlayer.updated_at = BsonDateTime::from_millis(GameClock::global().now_millis());
        if Db::global().db_player.replace(&dbPlayer).await.is_err() {
            return GameGomokuSettleAnswer {
                ok: false,
                new_beans: dbPlayer.beans,
                new_score: dbPlayer.score,
            };
        }

        self.rank_service.sync_player_ranks(&dbPlayer).await;
        info!(
            "离线五子棋终局结算完成: playerId={}, roomId={}, outcome={}, beans={}, score={}",
            dbPlayer.player_id,
            gomokuSettleAsk.room_id,
            gomokuSettleAsk.outcome,
            dbPlayer.beans,
            dbPlayer.score
        );
        GameGomokuSettleAnswer {
            ok: true,
            new_beans: dbPlayer.beans,
            new_score: dbPlayer.score,
        }
    }
}
