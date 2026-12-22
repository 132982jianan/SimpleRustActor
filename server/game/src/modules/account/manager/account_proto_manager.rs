use common::di::Injectable;
use common::proto::proto::{
    AccountFailPush, AccountLoginResp, ErrorCode, PlayerLoginResp, SectorInfo, SectorListResp,
};

/*
 功能：账号与选服领域 Protobuf 协议组装管理器，统一构造登录响应、失败推送与区服列表协议。
 */
#[derive(Default, Injectable)]
pub struct AccountProtoManager;

impl AccountProtoManager {
    /// 构建账号登录失败推送协议
    pub fn build_account_fail_push(
        &self,
        errorCode: i32,
        message: impl Into<String>,
    ) -> AccountFailPush {
        AccountFailPush {
            code: errorCode,
            message: message.into(),
        }
    }

    /// 构建账号登录成功响应协议
    pub fn build_account_login_response(
        &self,
        accountId: String,
        defaultSector: SectorInfo,
    ) -> AccountLoginResp {
        AccountLoginResp {
            account_id: accountId,
            default_sector: Some(defaultSector),
        }
    }

    /// 构建区服列表响应协议
    pub fn build_sector_list_response(&self, sectorInfos: Vec<SectorInfo>) -> SectorListResp {
        SectorListResp {
            sectors: sectorInfos,
        }
    }

    /// 构建角色选服登录失败响应协议
    pub fn build_player_login_error_response(
        &self,
        errorCode: ErrorCode,
        sectorId: i32,
    ) -> PlayerLoginResp {
        PlayerLoginResp {
            code: errorCode as i32,
            player: None,
            sector_id: sectorId,
            server_time: 0,
        }
    }
}
