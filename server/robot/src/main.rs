#![allow(non_snake_case)]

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
use tokio_tungstenite::tungstenite::Message as WebSocketMessage;
use tokio_tungstenite::{connect_async, MaybeTlsStream, WebSocketStream};

type Aes128EcbEncryptor = ecb::Encryptor<Aes128>;
type Aes128EcbDecryptor = ecb::Decryptor<Aes128>;

#[derive(Parser, Debug)]
#[command(name = "robot", about = "SimpleRustActor 端到端全链路自动化验收客户端")]
struct RobotArguments {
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
struct GameAddressResponse {
    ip: Option<String>,
    port: Option<i32>,
}

struct RobotClient {
    web_socket: WebSocketStream<MaybeTlsStream<TcpStream>>,
    aes_key: [u8; 16],
    receive_buffer: Vec<u8>,
    inbox: VecDeque<(i32, Vec<u8>)>,
}

impl RobotClient {
    async fn connect(webSocketUrl: &str) -> Result<Self> {
        let (mut webSocket, _) = connect_async(webSocketUrl).await?;
        let mut randomGenerator = rand::thread_rng();
        let privateKey = RsaPrivateKey::new(&mut randomGenerator, 1024)?;
        let publicKeyDer = privateKey.to_public_key().to_public_key_der()?;
        let handshakeFrame = prepend_varint32(publicKeyDer.as_bytes());
        webSocket
            .send(WebSocketMessage::Binary(handshakeFrame.into()))
            .await?;

        let mut receiveBuffer = Vec::new();
        let aesKey = loop {
            let webSocketMessage = tokio::time::timeout(Duration::from_secs(10), webSocket.next())
                .await?
                .ok_or_else(|| anyhow!("握手阶段连接被关闭"))??;
            if let WebSocketMessage::Binary(binaryBytes) = webSocketMessage {
                receiveBuffer.extend_from_slice(&binaryBytes);
                if let Some((encryptedKeyBytes, consumedBytes)) =
                    try_read_varint32_frame(&receiveBuffer, 1024 * 1024)
                        .map_err(|parseError| anyhow!(parseError))?
                {
                    receiveBuffer.drain(0..consumedBytes);
                    let decryptedKeyBytes =
                        privateKey.decrypt(Pkcs1v15Encrypt, &encryptedKeyBytes)?;
                    ensure!(
                        decryptedKeyBytes.len() == 16,
                        "服务端返回的 AES 密钥长度非法: {}",
                        decryptedKeyBytes.len()
                    );
                    let mut keyBytes = [0u8; 16];
                    keyBytes.copy_from_slice(&decryptedKeyBytes);
                    break keyBytes;
                }
            }
        };

        Ok(Self {
            web_socket: webSocket,
            aes_key: aesKey,
            receive_buffer: receiveBuffer,
            inbox: VecDeque::new(),
        })
    }

    async fn send<M: Message>(&mut self, messageId: MsgId, message: &M) -> Result<()> {
        let plainBytes = ClientMsgProtocol::encode_packet(messageId, message);
        let encryptor = Aes128EcbEncryptor::new(&self.aes_key.into());
        let mut encryptBuffer = vec![0u8; plainBytes.len() + 16];
        encryptBuffer[..plainBytes.len()].copy_from_slice(&plainBytes);
        let cipherBytes = encryptor
            .encrypt_padded_mut::<Pkcs7>(&mut encryptBuffer, plainBytes.len())
            .map_err(|encryptError| anyhow!("AES 加密失败: {encryptError:?}"))?;
        let framedBytes = prepend_varint32(cipherBytes);
        self.web_socket
            .send(WebSocketMessage::Binary(framedBytes.into()))
            .await?;
        Ok(())
    }

    async fn receive_next(&mut self, timeoutSeconds: u64) -> Result<(i32, Vec<u8>)> {
        if let Some(queuedMessage) = self.inbox.pop_front() {
            return Ok(queuedMessage);
        }
        let deadlineInstant = tokio::time::Instant::now() + Duration::from_secs(timeoutSeconds);
        loop {
            let remainingDuration =
                deadlineInstant.saturating_duration_since(tokio::time::Instant::now());
            ensure!(!remainingDuration.is_zero(), "等待服务端消息超时");
            let webSocketMessage =
                tokio::time::timeout(remainingDuration, self.web_socket.next())
                    .await?
                    .ok_or_else(|| anyhow!("连接已断开"))??;
            if let WebSocketMessage::Binary(binaryBytes) = webSocketMessage {
                self.receive_buffer.extend_from_slice(&binaryBytes);
                while let Some((cipherBytes, consumedBytes)) =
                    try_read_varint32_frame(&self.receive_buffer, 1024 * 1024)
                        .map_err(|parseError| anyhow!(parseError))?
                {
                    self.receive_buffer.drain(0..consumedBytes);
                    let decryptor = Aes128EcbDecryptor::new(&self.aes_key.into());
                    let mut decryptBuffer = cipherBytes;
                    let plainBytes = decryptor
                        .decrypt_padded_mut::<Pkcs7>(&mut decryptBuffer)
                        .map_err(|decryptError| anyhow!("AES 解密失败: {decryptError:?}"))?;
                    let decodedPacket = ClientMsgProtocol::decode_packet(plainBytes)?;
                    self.inbox
                        .push_back((decodedPacket.msg_id, decodedPacket.body));
                }
                if let Some(queuedMessage) = self.inbox.pop_front() {
                    return Ok(queuedMessage);
                }
            }
        }
    }

    async fn expect<M: Message + Default>(&mut self, targetMessageId: MsgId) -> Result<M> {
        let expectedMessageId = targetMessageId as i32;
        let deadlineInstant = tokio::time::Instant::now() + Duration::from_secs(10);
        let mut stashedMessages = VecDeque::new();
        loop {
            let remainingDuration =
                deadlineInstant.saturating_duration_since(tokio::time::Instant::now());
            ensure!(
                !remainingDuration.is_zero(),
                "超时未收到期望消息 {:?}",
                targetMessageId
            );
            let (receivedMessageId, bodyBytes) =
                self.receive_next(remainingDuration.as_secs().max(1)).await?;
            if receivedMessageId == expectedMessageId {
                while let Some(stashedMessage) = stashedMessages.pop_back() {
                    self.inbox.push_front(stashedMessage);
                }
                return Ok(M::decode(bodyBytes.as_slice())?);
            } else {
                stashedMessages.push_back((receivedMessageId, bodyBytes));
            }
        }
    }

    async fn login_full(
        &mut self,
        loginName: &str,
    ) -> Result<(PlayerLoginResp, PlayerLoginFinishPush)> {
        self.send(
            MsgId::MsgHeartBeatReq,
            &HeartBeatReq {
                client_time: 123456,
            },
        )
        .await?;
        let _heartBeatResponse: HeartBeatResp = self.expect(MsgId::MsgHeartBeatResp).await?;

        self.send(
            MsgId::MsgAccountLoginReq,
            &AccountLoginReq {
                login_type: LoginType::LoginDebug as i32,
                login_name: loginName.to_string(),
                token: String::new(),
            },
        )
        .await?;
        let _accountLoginResponse: AccountLoginResp =
            self.expect(MsgId::MsgAccountLoginResp).await?;

        self.send(MsgId::MsgSectorListReq, &SectorListReq {}).await?;
        let sectorListResponse: SectorListResp = self.expect(MsgId::MsgSectorListResp).await?;
        ensure!(
            sectorListResponse.sectors.len() == 1 && sectorListResponse.sectors[0].sector_id == 1
        );

        self.send(MsgId::MsgPlayerLoginReq, &PlayerLoginReq { sector_id: 1 })
            .await?;
        let playerLoginResponse: PlayerLoginResp = self.expect(MsgId::MsgPlayerLoginResp).await?;
        ensure!(playerLoginResponse.code == ErrorCode::ErrOk as i32);
        let loginFinishPush: PlayerLoginFinishPush =
            self.expect(MsgId::MsgPlayerLoginFinishPush).await?;
        Ok((playerLoginResponse, loginFinishPush))
    }

    async fn close(mut self) {
        let _ = self.web_socket.close(None).await;
    }
}

#[tokio::main]
async fn main() -> Result<()> {
    let robotArguments = RobotArguments::parse();
    let httpClient = reqwest::Client::new();
    let runTimestampSeconds = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)?
        .as_secs();

    println!("=== [1/8] 校验 Portal 健康与轮询路由 ===");
    let healthJson: serde_json::Value = httpClient
        .get(format!("{}/health", robotArguments.portal))
        .send()
        .await?
        .json()
        .await?;
    println!("  Portal /health => {healthJson}");
    ensure!(healthJson["status"] == "ok");
    let firstGameAddress: GameAddressResponse = httpClient
        .get(format!("{}/game", robotArguments.portal))
        .send()
        .await?
        .json()
        .await?;
    let secondGameAddress: GameAddressResponse = httpClient
        .get(format!("{}/game", robotArguments.portal))
        .send()
        .await?
        .json()
        .await?;
    println!(
        "  Portal /game #1 => {:?}, #2 => {:?}",
        firstGameAddress, secondGameAddress
    );
    ensure!(
        firstGameAddress.ip.is_some()
            && firstGameAddress.port.is_some()
            && secondGameAddress.port.is_some()
    );

    println!("=== [2/8] 校验跨服账号占位与顶号互踢 ===");
    let kickLoginName = format!("e2e_kick_{runTimestampSeconds}");
    let mut oldClient = RobotClient::connect(&robotArguments.game1_ws).await?;
    let (_oldLoginResponse, _) = oldClient.login_full(&kickLoginName).await?;

    let mut newClient = RobotClient::connect(&robotArguments.game2_ws).await?;
    newClient
        .send(
            MsgId::MsgAccountLoginReq,
            &AccountLoginReq {
                login_type: LoginType::LoginDebug as i32,
                login_name: kickLoginName.clone(),
                token: String::new(),
            },
        )
        .await?;
    let accountFailPush: AccountFailPush = newClient.expect(MsgId::MsgAccountFailPush).await?;
    ensure!(accountFailPush.code == ErrorCode::LoginAlreadyLogin as i32);
    let accountLogoutPush: AccountLogoutPush =
        oldClient.expect(MsgId::MsgAccountLogoutPush).await?;
    println!(
        "  跨服互踢验证通过: old收到reason={}, new收到code={}",
        accountLogoutPush.reason, accountFailPush.code
    );
    oldClient.close().await;
    // 旧连接踢出并释放占位后，再次登录应成功
    tokio::time::sleep(Duration::from_millis(200)).await;
    let (_reloginResponse, _) = newClient.login_full(&kickLoginName).await?;
    newClient.close().await;

    println!("=== [3/8] 校验商城免费每日领豆、限购与模拟购豆 ===");
    let alphaLoginName = format!("e2e_alpha_{runTimestampSeconds}");
    let betaLoginName = format!("e2e_beta_{runTimestampSeconds}");
    let mut alphaClient = RobotClient::connect(&robotArguments.game1_ws).await?;
    let (alphaLoginResponse, _) = alphaClient.login_full(&alphaLoginName).await?;
    let alphaPlayerBrief = alphaLoginResponse.player.unwrap();
    ensure!(alphaPlayerBrief.beans == 1000 && alphaPlayerBrief.score == 1000);

    alphaClient
        .send(MsgId::MsgShopListReq, &ShopListReq {})
        .await?;
    let shopListResponse: ShopListResp = alphaClient.expect(MsgId::MsgShopListResp).await?;
    let shopShelf = shopListResponse.shelf.unwrap();
    let freeShopItem = shopShelf
        .items
        .iter()
        .find(|shopItem| shopItem.shop_id == 1001)
        .unwrap();
    alphaClient
        .send(
            MsgId::MsgShopBuyReq,
            &ShopBuyReq {
                shop_id: freeShopItem.shop_id,
                day: shopShelf.day.clone(),
                purchased: 0,
                price_fen: freeShopItem.price_fen,
                beans: freeShopItem.beans,
            },
        )
        .await?;
    let buySuccessResponse: ShopBuyResp = alphaClient.expect(MsgId::MsgShopBuyResp).await?;
    ensure!(
        buySuccessResponse.code == ErrorCode::ErrOk as i32
            && buySuccessResponse.added_beans == 200
    );

    // 再次领取应被限购拦截（ShopDailyLimit）
    alphaClient
        .send(
            MsgId::MsgShopBuyReq,
            &ShopBuyReq {
                shop_id: freeShopItem.shop_id,
                day: shopShelf.day.clone(),
                purchased: 1,
                price_fen: freeShopItem.price_fen,
                beans: freeShopItem.beans,
            },
        )
        .await?;
    let buyLimitResponse: ShopBuyResp = alphaClient.expect(MsgId::MsgShopBuyResp).await?;
    ensure!(buyLimitResponse.code == ErrorCode::ShopDailyLimit as i32);
    println!("  商城领豆与每日限购校验通过 (beans: 1000 -> 1200)");

    println!("=== [4/8] 校验匹配预扣豆与取消匹配全额退豆 ===");
    alphaClient
        .send(MsgId::MsgGomokuMatchStartReq, &GomokuMatchStartReq {})
        .await?;
    let matchStartResponse: GomokuMatchStartResp =
        alphaClient.expect(MsgId::MsgGomokuMatchStartResp).await?;
    ensure!(
        matchStartResponse.code == ErrorCode::ErrOk as i32
            && matchStartResponse.remain_beans == 1150
    );

    alphaClient
        .send(MsgId::MsgGomokuMatchCancelReq, &GomokuMatchCancelReq {})
        .await?;
    let matchCancelResponse: GomokuMatchCancelResp =
        alphaClient.expect(MsgId::MsgGomokuMatchCancelResp).await?;
    ensure!(
        matchCancelResponse.code == ErrorCode::ErrOk as i32
            && matchCancelResponse.remain_beans == 1200
    );
    println!("  匹配入队扣豆与取消退豆校验通过 (1200 -> 1150 -> 1200)");

    println!("=== [5/8] 校验双人跨 Game 匹配、房间聊天、跨 Game 断线重连、求和拒绝与五连终局 ===");
    let mut betaClient = RobotClient::connect(&robotArguments.game2_ws).await?;
    let (betaLoginResponse, _) = betaClient.login_full(&betaLoginName).await?;
    let betaPlayerBrief = betaLoginResponse.player.unwrap();

    alphaClient
        .send(MsgId::MsgGomokuMatchStartReq, &GomokuMatchStartReq {})
        .await?;
    let _alphaMatchStart: GomokuMatchStartResp =
        alphaClient.expect(MsgId::MsgGomokuMatchStartResp).await?;
    betaClient
        .send(MsgId::MsgGomokuMatchStartReq, &GomokuMatchStartReq {})
        .await?;
    let _betaMatchStart: GomokuMatchStartResp =
        betaClient.expect(MsgId::MsgGomokuMatchStartResp).await?;

    let alphaMatchSuccess: GomokuMatchSuccessPush =
        alphaClient.expect(MsgId::MsgGomokuMatchSuccessPush).await?;
    let betaMatchSuccess: GomokuMatchSuccessPush =
        betaClient.expect(MsgId::MsgGomokuMatchSuccessPush).await?;
    ensure!(
        alphaMatchSuccess.room_id == betaMatchSuccess.room_id
            && alphaMatchSuccess.my_color != betaMatchSuccess.my_color
    );
    let _alphaSnapshot: GomokuRoomSnapshotPush =
        alphaClient.expect(MsgId::MsgGomokuRoomSnapshotPush).await?;
    let _betaSnapshot: GomokuRoomSnapshotPush =
        betaClient.expect(MsgId::MsgGomokuRoomSnapshotPush).await?;
    println!(
        "  双人匹配开房成功: roomId={}, alphaColor={}, betaColor={}",
        alphaMatchSuccess.room_id, alphaMatchSuccess.my_color, betaMatchSuccess.my_color
    );

    let (mut blackClient, mut whiteClient, whiteLoginName) = if alphaMatchSuccess.my_color == 1 {
        (alphaClient, betaClient, betaLoginName.clone())
    } else {
        (betaClient, alphaClient, alphaLoginName.clone())
    };

    // 房间聊天测试
    blackClient
        .send(
            MsgId::MsgChatSendReq,
            &ChatSendReq {
                channel: ChatChannel::ChatRoom as i32,
                content: "你好，来一局五子棋！".to_string(),
            },
        )
        .await?;
    let chatSendResponse: ChatSendResp = blackClient.expect(MsgId::MsgChatSendResp).await?;
    ensure!(chatSendResponse.code == ErrorCode::ErrOk as i32);
    let chatMessagePush: ChatMessagePush = whiteClient.expect(MsgId::MsgChatMessagePush).await?;
    ensure!(chatMessagePush.message.unwrap().content == "你好，来一局五子棋！");

    whiteClient
        .send(
            MsgId::MsgChatHistoryReq,
            &ChatHistoryReq {
                channel: ChatChannel::ChatRoom as i32,
            },
        )
        .await?;
    let chatHistoryResponse: ChatHistoryResp =
        whiteClient.expect(MsgId::MsgChatHistoryResp).await?;
    ensure!(chatHistoryResponse.messages.len() == 1);

    // 先走 3 手：黑(7,7)、白(8,7)、黑(7,8)
    for (isBlackTurn, columnIndex, rowIndex) in [(true, 7, 7), (false, 8, 7), (true, 7, 8)] {
        let moverClient = if isBlackTurn {
            &mut blackClient
        } else {
            &mut whiteClient
        };
        moverClient
            .send(
                MsgId::MsgGomokuMoveReq,
                &GomokuMoveReq {
                    x: columnIndex,
                    y: rowIndex,
                },
            )
            .await?;
        let moveResponse: GomokuMoveResp = moverClient.expect(MsgId::MsgGomokuMoveResp).await?;
        ensure!(moveResponse.code == ErrorCode::ErrOk as i32);
        let _: GomokuMovePush = blackClient.expect(MsgId::MsgGomokuMovePush).await?;
        let _: GomokuMovePush = whiteClient.expect(MsgId::MsgGomokuMovePush).await?;
    }

    // 模拟白棋断线并跨 Game 节点重连（从原节点切到另一台 Game 节点）
    whiteClient.close().await;
    let offlineStatusPush: GomokuPlayerStatusPush =
        blackClient.expect(MsgId::MsgGomokuPlayerStatusPush).await?;
    ensure!(!offlineStatusPush.online);
    println!("  白棋断线，黑棋收到离线状态推送且对局未判负");

    let reconnectWebSocketUrl = if alphaMatchSuccess.my_color == 1 {
        &robotArguments.game1_ws // 原来 beta 在 game2，现在重连到 game1!
    } else {
        &robotArguments.game2_ws // 原来 alpha 在 game1，现在重连到 game2!
    };
    tokio::time::sleep(Duration::from_millis(200)).await;
    let mut whiteClient = RobotClient::connect(reconnectWebSocketUrl).await?;
    let (_, whiteLoginFinishPush) = whiteClient.login_full(&whiteLoginName).await?;
    ensure!(
        whiteLoginFinishPush.in_room && whiteLoginFinishPush.room_id == alphaMatchSuccess.room_id
    );
    let whiteRoomSnapshot: GomokuRoomSnapshotPush =
        whiteClient.expect(MsgId::MsgGomokuRoomSnapshotPush).await?;
    ensure!(whiteRoomSnapshot.total_steps == 3 && whiteRoomSnapshot.recent_chats.len() == 1);
    let onlineStatusPush: GomokuPlayerStatusPush =
        blackClient.expect(MsgId::MsgGomokuPlayerStatusPush).await?;
    ensure!(onlineStatusPush.online);
    println!("  白棋跨 Game 节点重连成功，完整恢复 3 手棋盘与房聊历史！");

    // 校验发起求和 -> 拒绝求和
    whiteClient
        .send(MsgId::MsgGomokuDrawOfferReq, &GomokuDrawOfferReq {})
        .await?;
    let drawOfferResponse: GomokuDrawOfferResp =
        whiteClient.expect(MsgId::MsgGomokuDrawOfferResp).await?;
    ensure!(drawOfferResponse.code == ErrorCode::ErrOk as i32);
    let _drawOfferPush: GomokuDrawOfferPush =
        blackClient.expect(MsgId::MsgGomokuDrawOfferPush).await?;
    blackClient
        .send(
            MsgId::MsgGomokuDrawRespondReq,
            &GomokuDrawRespondReq { accept: false },
        )
        .await?;
    let drawRespondResponse: GomokuDrawRespondResp =
        blackClient.expect(MsgId::MsgGomokuDrawRespondResp).await?;
    ensure!(drawRespondResponse.code == ErrorCode::ErrOk as i32);
    let drawResultPush: GomokuDrawResultPush =
        whiteClient.expect(MsgId::MsgGomokuDrawResultPush).await?;
    ensure!(!drawResultPush.accepted);

    // 继续落子达成黑棋五连：白(8,8), 黑(7,9), 白(8,9), 黑(7,10), 白(8,10), 黑(7,11) -> 黑胜！
    for (isBlackTurn, columnIndex, rowIndex) in [
        (false, 8, 8),
        (true, 7, 9),
        (false, 8, 9),
        (true, 7, 10),
        (false, 8, 10),
        (true, 7, 11),
    ] {
        let moverClient = if isBlackTurn {
            &mut blackClient
        } else {
            &mut whiteClient
        };
        moverClient
            .send(
                MsgId::MsgGomokuMoveReq,
                &GomokuMoveReq {
                    x: columnIndex,
                    y: rowIndex,
                },
            )
            .await?;
        let moveResponse: GomokuMoveResp = moverClient.expect(MsgId::MsgGomokuMoveResp).await?;
        ensure!(moveResponse.code == ErrorCode::ErrOk as i32);
        let _: GomokuMovePush = blackClient.expect(MsgId::MsgGomokuMovePush).await?;
        let _: GomokuMovePush = whiteClient.expect(MsgId::MsgGomokuMovePush).await?;
    }

    let blackGameOverPush: GomokuGameOverPush =
        blackClient.expect(MsgId::MsgGomokuGameOverPush).await?;
    let whiteGameOverPush: GomokuGameOverPush =
        whiteClient.expect(MsgId::MsgGomokuGameOverPush).await?;
    ensure!(
        blackGameOverPush.winner_color == GomokuPieceColor::GomokuPieceBlack as i32
            && blackGameOverPush.reason == GomokuGameOverReason::GomokuGameOverFiveInRow as i32
            && whiteGameOverPush.winner_player_id == blackGameOverPush.winner_player_id
    );
    println!(
        "  黑棋五连胜结算成功: details={:?}",
        blackGameOverPush.details
    );

    println!("=== [6/8] 校验积分榜与豆子榜（Redis ZSet） ===");
    blackClient
        .send(
            MsgId::MsgRankListReq,
            &RankListReq {
                top_n: 20,
                rank_type: RankType::RankScore as i32,
            },
        )
        .await?;
    let scoreRankResponse: RankListResp = blackClient.expect(MsgId::MsgRankListResp).await?;
    ensure!(
        scoreRankResponse.code == ErrorCode::ErrOk as i32 && scoreRankResponse.my_score == 1010
    );

    blackClient
        .send(
            MsgId::MsgRankListReq,
            &RankListReq {
                top_n: 20,
                rank_type: RankType::RankBeans as i32,
            },
        )
        .await?;
    let beansRankResponse: RankListResp = blackClient.expect(MsgId::MsgRankListResp).await?;
    ensure!(
        beansRankResponse.code == ErrorCode::ErrOk as i32 && !beansRankResponse.entries.is_empty()
    );
    println!(
        "  双维度排行榜校验通过: scoreRank(myRank={}, myScore={}), beansRankCount={}",
        scoreRankResponse.my_rank,
        scoreRankResponse.my_score,
        beansRankResponse.entries.len()
    );

    println!("=== [7/8] 校验 72 小时终局棋谱回放 ===");
    blackClient
        .send(MsgId::MsgGomokuReplayListReq, &GomokuReplayListReq {})
        .await?;
    let replayListResponse: GomokuReplayListResp =
        blackClient.expect(MsgId::MsgGomokuReplayListResp).await?;
    ensure!(
        replayListResponse.code == ErrorCode::ErrOk as i32 && !replayListResponse.games.is_empty()
    );
    let replayId = replayListResponse.games[0].replay_id;

    blackClient
        .send(
            MsgId::MsgGomokuReplayPlayReq,
            &GomokuReplayPlayReq {
                replay_id: replayId,
            },
        )
        .await?;
    let replayPlayResponse: GomokuReplayPlayResp =
        blackClient.expect(MsgId::MsgGomokuReplayPlayResp).await?;
    ensure!(
        replayPlayResponse.code == ErrorCode::ErrOk as i32
            && replayPlayResponse.actions.len() == 11,
        "棋谱步数异常: {}",
        replayPlayResponse.actions.len()
    );
    println!(
        "  72h 棋谱回放校验通过: replayId={}, actions={}",
        replayId,
        replayPlayResponse.actions.len()
    );

    println!("=== [8/8] 校验 Insight 集群巡检、Luban 热重载与逻辑时钟推进/重置防复活 ===");
    let clusterNodesJson: serde_json::Value = httpClient
        .get(format!("{}/api/nodes", robotArguments.insight))
        .send()
        .await?
        .json()
        .await?;
    let clusterNodeArray = clusterNodesJson
        .as_array()
        .ok_or_else(|| anyhow!("nodes 非数组"))?;
    println!("  Insight /api/nodes 在线节点数={}", clusterNodeArray.len());
    ensure!(clusterNodeArray.len() >= 7);
    for nodeJson in clusterNodeArray {
        ensure!(nodeJson["reachable"] == true, "节点不可达: {nodeJson}");
    }

    let reloadConfigJson: serde_json::Value = httpClient
        .post(format!("{}/api/config/reload", robotArguments.insight))
        .send()
        .await?
        .json()
        .await?;
    for reloadItem in reloadConfigJson.as_array().unwrap() {
        ensure!(reloadItem["ok"] == true, "配置热重载失败: {reloadItem}");
    }
    println!("  全集群 7 节点 Luban 配置热重载全部成功");

    // 快进 73 逻辑小时 -> 棋谱应过期不可播放
    let advanceTimeJson: serde_json::Value = httpClient
        .post(format!("{}/api/game-time/update", robotArguments.insight))
        .json(&serde_json::json!({ "operation": "ADD_HOURS", "deltaHours": 73 }))
        .send()
        .await?
        .json()
        .await?;
    ensure!(
        advanceTimeJson["success"] == true,
        "推进逻辑时钟失败: {advanceTimeJson}"
    );

    blackClient
        .send(
            MsgId::MsgGomokuReplayPlayReq,
            &GomokuReplayPlayReq {
                replay_id: replayId,
            },
        )
        .await?;
    let expiredReplayResponse: GomokuReplayPlayResp =
        blackClient.expect(MsgId::MsgGomokuReplayPlayResp).await?;
    ensure!(expiredReplayResponse.code == ErrorCode::GomokuReplayUnavailable as i32);
    println!("  快进 73h 后棋谱正确判定过期 (GomokuReplayUnavailable)");

    // 重置逻辑时钟 -> Center 提前按回拨前时间清理，棋谱绝不复活！
    let resetTimeJson: serde_json::Value = httpClient
        .post(format!("{}/api/game-time/reset", robotArguments.insight))
        .send()
        .await?
        .json()
        .await?;
    ensure!(
        resetTimeJson["success"] == true,
        "重置逻辑时钟失败: {resetTimeJson}"
    );

    blackClient
        .send(
            MsgId::MsgGomokuReplayPlayReq,
            &GomokuReplayPlayReq {
                replay_id: replayId,
            },
        )
        .await?;
    let afterResetReplayResponse: GomokuReplayPlayResp =
        blackClient.expect(MsgId::MsgGomokuReplayPlayResp).await?;
    ensure!(afterResetReplayResponse.code == ErrorCode::GomokuReplayUnavailable as i32);
    println!("  时钟重置清零后已过期棋谱彻底清理未复活！");

    let _ = betaPlayerBrief;
    blackClient.close().await;
    whiteClient.close().await;
    println!("\n[PASS] SimpleRustActor 全链路 8 大验收场景 100% 通过！");
    Ok(())
}
