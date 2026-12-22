use aes::cipher::block_padding::Pkcs7;
use aes::cipher::{BlockDecryptMut, BlockEncryptMut, KeyInit};
use aes::Aes128;
use anyhow::{anyhow, ensure, Result};
use clap::Parser;
use common::net::{prepend_varint32, try_read_varint32_frame};
use common::proto::proto::{
    AccountFailPush, AccountLoginReq, AccountLoginResp, AccountLogoutPush, ChatChannel,
    ChatHistoryReq, ChatHistoryResp, ChatMessagePush, ChatSendReq, ChatSendResp, ErrorCode,
    GomokuDrawOfferPush, GomokuDrawOfferReq, GomokuDrawOfferResp, GomokuDrawRespondReq,
    GomokuDrawRespondResp, GomokuDrawResultPush, GomokuGameOverPush, GomokuGameOverReason,
    GomokuMatchCancelReq, GomokuMatchCancelResp, GomokuMatchStartReq, GomokuMatchStartResp,
    GomokuMatchSuccessPush, GomokuMovePush, GomokuMoveReq, GomokuMoveResp, GomokuPieceColor,
    GomokuPlayerStatusPush, GomokuReplayListReq, GomokuReplayListResp, GomokuReplayPlayReq,
    GomokuReplayPlayResp, GomokuRoomSnapshotPush, HeartBeatReq, HeartBeatResp, LoginType, MsgId,
    PlayerLoginFinishPush, PlayerLoginReq, PlayerLoginResp, RankListReq, RankListResp, RankType,
    SectorListReq, SectorListResp, ShopBuyReq, ShopBuyResp, ShopListReq, ShopListResp,
};
use common::proto::ClientMsgProtocol;
use futures::{SinkExt, StreamExt};
use prost::Message;
use rsa::pkcs8::EncodePublicKey;
use rsa::{Pkcs1v15Encrypt, RsaPrivateKey};
use serde::Deserialize;
use std::collections::VecDeque;
use std::time::Duration;
use tokio::net::TcpStream;
use tokio_tungstenite::tungstenite::Message as WsMessage;
use tokio_tungstenite::{connect_async, MaybeTlsStream, WebSocketStream};

type Aes128EcbEnc = ecb::Encryptor<Aes128>;
type Aes128EcbDec = ecb::Decryptor<Aes128>;

#[derive(Parser, Debug)]
#[command(name = "robot", about = "SimpleRustActor 端到端全链路自动化验收客户端")]
struct Args {
    /// Portal HTTP 地址
    #[arg(long, default_value = "http://127.0.0.1:20000")]
    portal: String,

    /// Insight HTTP 地址
    #[arg(long, default_value = "http://127.0.0.1:20900")]
    insight: String,

    /// 指定 game1 WS 地址（用于测试跨 Game 断线重连）
    #[arg(long, default_value = "ws://127.0.0.1:20100/ws")]
    game1_ws: String,

    /// 指定 game2 WS 地址（用于测试跨 Game 断线重连）
    #[arg(long, default_value = "ws://127.0.0.1:20101/ws")]
    game2_ws: String,
}

#[derive(Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
struct GameAddrResp {
    ip: Option<String>,
    port: Option<i32>,
}

struct RobotClient {
    ws: WebSocketStream<MaybeTlsStream<TcpStream>>,
    aes_key: [u8; 16],
    recv_buf: Vec<u8>,
    inbox: VecDeque<(i32, Vec<u8>)>,
}

impl RobotClient {
    async fn connect(ws_url: &str) -> Result<Self> {
        let (mut ws, _) = connect_async(ws_url).await?;
        let mut rng = rand::thread_rng();
        let priv_key = RsaPrivateKey::new(&mut rng, 1024)?;
        let pub_der = priv_key.to_public_key().to_public_key_der()?;
        let handshake_frame = prepend_varint32(pub_der.as_bytes());
        ws.send(WsMessage::Binary(handshake_frame.into())).await?;

        let mut recv_buf = Vec::new();
        let aes_key = loop {
            let msg = tokio::time::timeout(Duration::from_secs(10), ws.next())
                .await?
                .ok_or_else(|| anyhow!("握手阶段连接被关闭"))??;
            if let WsMessage::Binary(bytes) = msg {
                recv_buf.extend_from_slice(&bytes);
                if let Some((enc_key, consumed)) =
                    try_read_varint32_frame(&recv_buf, 1024 * 1024).map_err(|e| anyhow!(e))?
                {
                    recv_buf.drain(0..consumed);
                    let raw = priv_key.decrypt(Pkcs1v15Encrypt, &enc_key)?;
                    ensure!(raw.len() == 16, "服务端返回的 AES 密钥长度非法: {}", raw.len());
                    let mut k = [0u8; 16];
                    k.copy_from_slice(&raw);
                    break k;
                }
            }
        };

        Ok(Self {
            ws,
            aes_key,
            recv_buf,
            inbox: VecDeque::new(),
        })
    }

    async fn send<M: Message>(&mut self, msg_id: MsgId, msg: &M) -> Result<()> {
        let plain = ClientMsgProtocol::encode_packet(msg_id, msg);
        let enc = Aes128EcbEnc::new(&self.aes_key.into());
        let mut buf = vec![0u8; plain.len() + 16];
        buf[..plain.len()].copy_from_slice(&plain);
        let cipher = enc
            .encrypt_padded_mut::<Pkcs7>(&mut buf, plain.len())
            .map_err(|e| anyhow!("AES 加密失败: {e:?}"))?;
        let frame = prepend_varint32(cipher);
        self.ws.send(WsMessage::Binary(frame.into())).await?;
        Ok(())
    }

    async fn recv_next(&mut self, timeout_secs: u64) -> Result<(i32, Vec<u8>)> {
        if let Some(item) = self.inbox.pop_front() {
            return Ok(item);
        }
        let deadline = tokio::time::Instant::now() + Duration::from_secs(timeout_secs);
        loop {
            let rem = deadline.saturating_duration_since(tokio::time::Instant::now());
            ensure!(!rem.is_zero(), "等待服务端消息超时");
            let msg = tokio::time::timeout(rem, self.ws.next())
                .await?
                .ok_or_else(|| anyhow!("连接已断开"))??;
            if let WsMessage::Binary(bytes) = msg {
                self.recv_buf.extend_from_slice(&bytes);
                while let Some((cipher, consumed)) =
                    try_read_varint32_frame(&self.recv_buf, 1024 * 1024).map_err(|e| anyhow!(e))?
                {
                    self.recv_buf.drain(0..consumed);
                    let dec = Aes128EcbDec::new(&self.aes_key.into());
                    let mut dec_buf = cipher;
                    let plain = dec
                        .decrypt_padded_mut::<Pkcs7>(&mut dec_buf)
                        .map_err(|e| anyhow!("AES 解密失败: {e:?}"))?;
                    let pkt = ClientMsgProtocol::decode_packet(plain)?;
                    self.inbox.push_back((pkt.msg_id, pkt.body));
                }
                if let Some(item) = self.inbox.pop_front() {
                    return Ok(item);
                }
            }
        }
    }

    async fn expect<M: Message + Default>(&mut self, target: MsgId) -> Result<M> {
        let target_id = target as i32;
        let deadline = tokio::time::Instant::now() + Duration::from_secs(10);
        let mut stashed = VecDeque::new();
        loop {
            let rem = deadline.saturating_duration_since(tokio::time::Instant::now());
            ensure!(!rem.is_zero(), "超时未收到期望消息 {:?}", target);
            let (id, body) = self.recv_next(rem.as_secs().max(1)).await?;
            if id == target_id {
                while let Some(back) = stashed.pop_back() {
                    self.inbox.push_front(back);
                }
                return Ok(M::decode(body.as_slice())?);
            } else {
                stashed.push_back((id, body));
            }
        }
    }

    async fn login_full(&mut self, login_name: &str) -> Result<(PlayerLoginResp, PlayerLoginFinishPush)> {
        self.send(
            MsgId::MsgHeartBeatReq,
            &HeartBeatReq {
                client_time: 123456,
            },
        )
        .await?;
        let _hb: HeartBeatResp = self.expect(MsgId::MsgHeartBeatResp).await?;

        self.send(
            MsgId::MsgAccountLoginReq,
            &AccountLoginReq {
                login_type: LoginType::LoginDebug as i32,
                login_name: login_name.to_string(),
                token: String::new(),
            },
        )
        .await?;
        let _acc: AccountLoginResp = self.expect(MsgId::MsgAccountLoginResp).await?;

        self.send(MsgId::MsgSectorListReq, &SectorListReq {}).await?;
        let sectors: SectorListResp = self.expect(MsgId::MsgSectorListResp).await?;
        ensure!(sectors.sectors.len() == 1 && sectors.sectors[0].sector_id == 1);

        self.send(MsgId::MsgPlayerLoginReq, &PlayerLoginReq { sector_id: 1 })
            .await?;
        let login_resp: PlayerLoginResp = self.expect(MsgId::MsgPlayerLoginResp).await?;
        ensure!(login_resp.code == ErrorCode::ErrOk as i32);
        let finish: PlayerLoginFinishPush = self.expect(MsgId::MsgPlayerLoginFinishPush).await?;
        Ok((login_resp, finish))
    }

    async fn close(mut self) {
        let _ = self.ws.close(None).await;
    }
}

#[tokio::main]
async fn main() -> Result<()> {
    let args = Args::parse();
    let http = reqwest::Client::new();
    let run_tag = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)?
        .as_secs();

    println!("=== [1/8] 校验 Portal 健康与轮询路由 ===");
    let health: serde_json::Value = http
        .get(format!("{}/health", args.portal))
        .send()
        .await?
        .json()
        .await?;
    println!("  Portal /health => {health}");
    ensure!(health["status"] == "ok");
    let g1: GameAddrResp = http
        .get(format!("{}/game", args.portal))
        .send()
        .await?
        .json()
        .await?;
    let g2: GameAddrResp = http
        .get(format!("{}/game", args.portal))
        .send()
        .await?
        .json()
        .await?;
    println!("  Portal /game #1 => {:?}, #2 => {:?}", g1, g2);
    ensure!(g1.ip.is_some() && g1.port.is_some() && g2.port.is_some());

    println!("=== [2/8] 校验跨服账号占位与顶号互踢 ===");
    let kick_name = format!("e2e_kick_{run_tag}");
    let mut c_old = RobotClient::connect(&args.game1_ws).await?;
    let (_p, _) = c_old.login_full(&kick_name).await?;

    let mut c_new = RobotClient::connect(&args.game2_ws).await?;
    c_new
        .send(
            MsgId::MsgAccountLoginReq,
            &AccountLoginReq {
                login_type: LoginType::LoginDebug as i32,
                login_name: kick_name.clone(),
                token: String::new(),
            },
        )
        .await?;
    let fail_push: AccountFailPush = c_new.expect(MsgId::MsgAccountFailPush).await?;
    ensure!(fail_push.code == ErrorCode::LoginAlreadyLogin as i32);
    let logout_push: AccountLogoutPush = c_old.expect(MsgId::MsgAccountLogoutPush).await?;
    println!(
        "  跨服互踢验证通过: old收到reason={}, new收到code={}",
        logout_push.reason, fail_push.code
    );
    c_old.close().await;
    // 旧连接踢出并释放占位后，再次登录应成功
    tokio::time::sleep(Duration::from_millis(200)).await;
    let (_p2, _) = c_new.login_full(&kick_name).await?;
    c_new.close().await;

    println!("=== [3/8] 校验商城免费每日领豆、限购与模拟购豆 ===");
    let name_a = format!("e2e_alpha_{run_tag}");
    let name_b = format!("e2e_beta_{run_tag}");
    let mut pa = RobotClient::connect(&args.game1_ws).await?;
    let (pa_login, _) = pa.login_full(&name_a).await?;
    let pa_brief = pa_login.player.unwrap();
    ensure!(pa_brief.beans == 1000 && pa_brief.score == 1000);

    pa.send(MsgId::MsgShopListReq, &ShopListReq {}).await?;
    let shop_list: ShopListResp = pa.expect(MsgId::MsgShopListResp).await?;
    let shelf = shop_list.shelf.unwrap();
    let free_item = shelf.items.iter().find(|i| i.shop_id == 1001).unwrap();
    pa.send(
        MsgId::MsgShopBuyReq,
        &ShopBuyReq {
            shop_id: free_item.shop_id,
            day: shelf.day.clone(),
            purchased: 0,
            price_fen: free_item.price_fen,
            beans: free_item.beans,
        },
    )
    .await?;
    let buy_ok: ShopBuyResp = pa.expect(MsgId::MsgShopBuyResp).await?;
    ensure!(buy_ok.code == ErrorCode::ErrOk as i32 && buy_ok.added_beans == 200);

    // 再次领取应被限购拦截（ShopDailyLimit）
    pa.send(
        MsgId::MsgShopBuyReq,
        &ShopBuyReq {
            shop_id: free_item.shop_id,
            day: shelf.day.clone(),
            purchased: 1,
            price_fen: free_item.price_fen,
            beans: free_item.beans,
        },
    )
    .await?;
    let buy_lim: ShopBuyResp = pa.expect(MsgId::MsgShopBuyResp).await?;
    ensure!(buy_lim.code == ErrorCode::ShopDailyLimit as i32);
    println!("  商城领豆与每日限购校验通过 (beans: 1000 -> 1200)");

    println!("=== [4/8] 校验匹配预扣豆与取消匹配全额退豆 ===");
    pa.send(MsgId::MsgGomokuMatchStartReq, &GomokuMatchStartReq {})
        .await?;
    let ms: GomokuMatchStartResp = pa.expect(MsgId::MsgGomokuMatchStartResp).await?;
    ensure!(ms.code == ErrorCode::ErrOk as i32 && ms.remain_beans == 1150);

    pa.send(MsgId::MsgGomokuMatchCancelReq, &GomokuMatchCancelReq {})
        .await?;
    let mc: GomokuMatchCancelResp = pa.expect(MsgId::MsgGomokuMatchCancelResp).await?;
    ensure!(mc.code == ErrorCode::ErrOk as i32 && mc.remain_beans == 1200);
    println!("  匹配入队扣豆与取消退豆校验通过 (1200 -> 1150 -> 1200)");

    println!("=== [5/8] 校验双人跨 Game 匹配、房间聊天、跨 Game 断线重连、求和拒绝与五连终局 ===");
    let mut pb = RobotClient::connect(&args.game2_ws).await?;
    let (pb_login, _) = pb.login_full(&name_b).await?;
    let pb_brief = pb_login.player.unwrap();

    pa.send(MsgId::MsgGomokuMatchStartReq, &GomokuMatchStartReq {})
        .await?;
    let _ms_a: GomokuMatchStartResp = pa.expect(MsgId::MsgGomokuMatchStartResp).await?;
    pb.send(MsgId::MsgGomokuMatchStartReq, &GomokuMatchStartReq {})
        .await?;
    let _ms_b: GomokuMatchStartResp = pb.expect(MsgId::MsgGomokuMatchStartResp).await?;

    let match_a: GomokuMatchSuccessPush = pa.expect(MsgId::MsgGomokuMatchSuccessPush).await?;
    let match_b: GomokuMatchSuccessPush = pb.expect(MsgId::MsgGomokuMatchSuccessPush).await?;
    ensure!(match_a.room_id == match_b.room_id && match_a.my_color != match_b.my_color);
    let _snap_a: GomokuRoomSnapshotPush = pa.expect(MsgId::MsgGomokuRoomSnapshotPush).await?;
    let _snap_b: GomokuRoomSnapshotPush = pb.expect(MsgId::MsgGomokuRoomSnapshotPush).await?;
    println!(
        "  双人匹配开房成功: roomId={}, alphaColor={}, betaColor={}",
        match_a.room_id, match_a.my_color, match_b.my_color
    );

    let (mut black, mut white, white_name) = if match_a.my_color == 1 {
        (pa, pb, name_b.clone())
    } else {
        (pb, pa, name_a.clone())
    };

    // 房间聊天测试
    black
        .send(
            MsgId::MsgChatSendReq,
            &ChatSendReq {
                channel: ChatChannel::ChatRoom as i32,
                content: "你好，来一局五子棋！".to_string(),
            },
        )
        .await?;
    let chat_resp: ChatSendResp = black.expect(MsgId::MsgChatSendResp).await?;
    ensure!(chat_resp.code == ErrorCode::ErrOk as i32);
    let chat_push: ChatMessagePush = white.expect(MsgId::MsgChatMessagePush).await?;
    ensure!(chat_push.message.unwrap().content == "你好，来一局五子棋！");

    white
        .send(
            MsgId::MsgChatHistoryReq,
            &ChatHistoryReq {
                channel: ChatChannel::ChatRoom as i32,
            },
        )
        .await?;
    let hist: ChatHistoryResp = white.expect(MsgId::MsgChatHistoryResp).await?;
    ensure!(hist.messages.len() == 1);

    // 先走 3 手：黑(7,7)、白(8,7)、黑(7,8)
    for (is_black, x, y) in [(true, 7, 7), (false, 8, 7), (true, 7, 8)] {
        let mover = if is_black { &mut black } else { &mut white };
        mover.send(MsgId::MsgGomokuMoveReq, &GomokuMoveReq { x, y }).await?;
        let r: GomokuMoveResp = mover.expect(MsgId::MsgGomokuMoveResp).await?;
        ensure!(r.code == ErrorCode::ErrOk as i32);
        let _: GomokuMovePush = black.expect(MsgId::MsgGomokuMovePush).await?;
        let _: GomokuMovePush = white.expect(MsgId::MsgGomokuMovePush).await?;
    }

    // 模拟白棋断线并跨 Game 节点重连（从原节点切到另一台 Game 节点）
    white.close().await;
    let offline_push: GomokuPlayerStatusPush = black.expect(MsgId::MsgGomokuPlayerStatusPush).await?;
    ensure!(!offline_push.online);
    println!("  白棋断线，黑棋收到离线状态推送且对局未判负");

    let reconnect_ws = if match_a.my_color == 1 {
        &args.game1_ws // 原来 beta 在 game2，现在重连到 game1!
    } else {
        &args.game2_ws // 原来 alpha 在 game1，现在重连到 game2!
    };
    tokio::time::sleep(Duration::from_millis(200)).await;
    let mut white = RobotClient::connect(reconnect_ws).await?;
    let (_, finish_w) = white.login_full(&white_name).await?;
    ensure!(finish_w.in_room && finish_w.room_id == match_a.room_id);
    let snap_w: GomokuRoomSnapshotPush = white.expect(MsgId::MsgGomokuRoomSnapshotPush).await?;
    ensure!(snap_w.total_steps == 3 && snap_w.recent_chats.len() == 1);
    let online_push: GomokuPlayerStatusPush = black.expect(MsgId::MsgGomokuPlayerStatusPush).await?;
    ensure!(online_push.online);
    println!("  白棋跨 Game 节点重连成功，完整恢复 3 手棋盘与房聊历史！");

    // 校验发起求和 -> 拒绝求和
    white.send(MsgId::MsgGomokuDrawOfferReq, &GomokuDrawOfferReq {}).await?;
    let do_resp: GomokuDrawOfferResp = white.expect(MsgId::MsgGomokuDrawOfferResp).await?;
    ensure!(do_resp.code == ErrorCode::ErrOk as i32);
    let _do_push: GomokuDrawOfferPush = black.expect(MsgId::MsgGomokuDrawOfferPush).await?;
    black
        .send(
            MsgId::MsgGomokuDrawRespondReq,
            &GomokuDrawRespondReq { accept: false },
        )
        .await?;
    let dr_resp: GomokuDrawRespondResp = black.expect(MsgId::MsgGomokuDrawRespondResp).await?;
    ensure!(dr_resp.code == ErrorCode::ErrOk as i32);
    let dr_push: GomokuDrawResultPush = white.expect(MsgId::MsgGomokuDrawResultPush).await?;
    ensure!(!dr_push.accepted);

    // 继续落子达成黑棋五连：白(8,8), 黑(7,9), 白(8,9), 黑(7,10), 白(8,10), 黑(7,11) -> 黑胜！
    for (is_black, x, y) in [
        (false, 8, 8),
        (true, 7, 9),
        (false, 8, 9),
        (true, 7, 10),
        (false, 8, 10),
        (true, 7, 11),
    ] {
        let mover = if is_black { &mut black } else { &mut white };
        mover.send(MsgId::MsgGomokuMoveReq, &GomokuMoveReq { x, y }).await?;
        let r: GomokuMoveResp = mover.expect(MsgId::MsgGomokuMoveResp).await?;
        ensure!(r.code == ErrorCode::ErrOk as i32);
        let _: GomokuMovePush = black.expect(MsgId::MsgGomokuMovePush).await?;
        let _: GomokuMovePush = white.expect(MsgId::MsgGomokuMovePush).await?;
    }

    let over_b: GomokuGameOverPush = black.expect(MsgId::MsgGomokuGameOverPush).await?;
    let over_w: GomokuGameOverPush = white.expect(MsgId::MsgGomokuGameOverPush).await?;
    ensure!(
        over_b.winner_color == GomokuPieceColor::GomokuPieceBlack as i32
            && over_b.reason == GomokuGameOverReason::GomokuGameOverFiveInRow as i32
            && over_w.winner_player_id == over_b.winner_player_id
    );
    println!("  黑棋五连胜结算成功: details={:?}", over_b.details);

    println!("=== [6/8] 校验积分榜与豆子榜（Redis ZSet） ===");
    black
        .send(
            MsgId::MsgRankListReq,
            &RankListReq {
                top_n: 20,
                rank_type: RankType::RankScore as i32,
            },
        )
        .await?;
    let score_rank: RankListResp = black.expect(MsgId::MsgRankListResp).await?;
    ensure!(score_rank.code == ErrorCode::ErrOk as i32 && score_rank.my_score == 1010);

    black
        .send(
            MsgId::MsgRankListReq,
            &RankListReq {
                top_n: 20,
                rank_type: RankType::RankBeans as i32,
            },
        )
        .await?;
    let beans_rank: RankListResp = black.expect(MsgId::MsgRankListResp).await?;
    ensure!(beans_rank.code == ErrorCode::ErrOk as i32 && !beans_rank.entries.is_empty());
    println!(
        "  双维度排行榜校验通过: scoreRank(myRank={}, myScore={}), beansRankCount={}",
        score_rank.my_rank,
        score_rank.my_score,
        beans_rank.entries.len()
    );

    println!("=== [7/8] 校验 72 小时终局棋谱回放 ===");
    black.send(MsgId::MsgGomokuReplayListReq, &GomokuReplayListReq {}).await?;
    let rep_list: GomokuReplayListResp = black.expect(MsgId::MsgGomokuReplayListResp).await?;
    ensure!(rep_list.code == ErrorCode::ErrOk as i32 && !rep_list.games.is_empty());
    let replay_id = rep_list.games[0].replay_id;

    black
        .send(MsgId::MsgGomokuReplayPlayReq, &GomokuReplayPlayReq { replay_id })
        .await?;
    let rep_play: GomokuReplayPlayResp = black.expect(MsgId::MsgGomokuReplayPlayResp).await?;
    ensure!(
        rep_play.code == ErrorCode::ErrOk as i32 && rep_play.actions.len() == 11, // 9 moves + offer_draw + reject_draw
        "棋谱步数异常: {}",
        rep_play.actions.len()
    );
    println!(
        "  72h 棋谱回放校验通过: replayId={}, actions={}",
        replay_id,
        rep_play.actions.len()
    );

    println!("=== [8/8] 校验 Insight 集群巡检、Luban 热重载与逻辑时钟推进/重置防复活 ===");
    let nodes: serde_json::Value = http
        .get(format!("{}/api/nodes", args.insight))
        .send()
        .await?
        .json()
        .await?;
    let node_arr = nodes.as_array().ok_or_else(|| anyhow!("nodes 非数组"))?;
    println!("  Insight /api/nodes 在线节点数={}", node_arr.len());
    ensure!(node_arr.len() >= 7);
    for n in node_arr {
        ensure!(n["reachable"] == true, "节点不可达: {n}");
    }

    let reload: serde_json::Value = http
        .post(format!("{}/api/config/reload", args.insight))
        .send()
        .await?
        .json()
        .await?;
    for r in reload.as_array().unwrap() {
        ensure!(r["ok"] == true, "配置热重载失败: {r}");
    }
    println!("  全集群 7 节点 Luban 配置热重载全部成功");

    // 快进 73 逻辑小时 -> 棋谱应过期不可播放
    let adv: serde_json::Value = http
        .post(format!("{}/api/game-time/update", args.insight))
        .json(&serde_json::json!({ "operation": "ADD_HOURS", "deltaHours": 73 }))
        .send()
        .await?
        .json()
        .await?;
    ensure!(adv["success"] == true, "推进逻辑时钟失败: {adv}");

    black
        .send(MsgId::MsgGomokuReplayPlayReq, &GomokuReplayPlayReq { replay_id })
        .await?;
    let rep_expired: GomokuReplayPlayResp = black.expect(MsgId::MsgGomokuReplayPlayResp).await?;
    ensure!(rep_expired.code == ErrorCode::GomokuReplayUnavailable as i32);
    println!("  快进 73h 后棋谱正确判定过期 (GomokuReplayUnavailable)");

    // 重置逻辑时钟 -> Center 提前按回拨前时间清理，棋谱绝不复活！
    let reset: serde_json::Value = http
        .post(format!("{}/api/game-time/reset", args.insight))
        .send()
        .await?
        .json()
        .await?;
    ensure!(reset["success"] == true, "重置逻辑时钟失败: {reset}");

    black
        .send(MsgId::MsgGomokuReplayPlayReq, &GomokuReplayPlayReq { replay_id })
        .await?;
    let rep_after_reset: GomokuReplayPlayResp = black.expect(MsgId::MsgGomokuReplayPlayResp).await?;
    ensure!(rep_after_reset.code == ErrorCode::GomokuReplayUnavailable as i32);
    println!("  时钟重置清零后已过期棋谱彻底清理未复活！");

    let _ = pb_brief;
    black.close().await;
    white.close().await;
    println!("\n[PASS] SimpleRustActor 全链路 8 大验收场景 100% 通过！");
    Ok(())
}
