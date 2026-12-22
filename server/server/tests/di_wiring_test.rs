#![allow(non_snake_case)]

use center::center_start::CenterStart;
use common::common_start::CommonStart;
use common::di::Container;
use game::game_start::GameStart;
use insight::insight_start::InsightStart;
use portal::portal_start::PortalStart;
use room::room_start::RoomStart;

/*
 功能：校验五类节点（Portal / Insight / Center / Room / Game）的全部 #[inject] 依赖均可完整装配。
 */
#[test]
fn test_all_five_nodes_di_wiring() {
    let portalContainer = Container::new();
    CommonStart::register_common_beans(&portalContainer);
    PortalStart::register_beans(&portalContainer);
    portalContainer
        .validate_wiring()
        .expect("portal DI 装配校验失败");

    let insightContainer = Container::new();
    CommonStart::register_common_beans(&insightContainer);
    InsightStart::register_beans(&insightContainer);
    insightContainer
        .validate_wiring()
        .expect("insight DI 装配校验失败");

    let centerContainer = Container::new();
    CommonStart::register_common_beans(&centerContainer);
    CenterStart::register_beans(&centerContainer);
    centerContainer
        .validate_wiring()
        .expect("center DI 装配校验失败");

    let roomContainer = Container::new();
    CommonStart::register_common_beans(&roomContainer);
    RoomStart::register_beans(&roomContainer);
    roomContainer
        .validate_wiring()
        .expect("room DI 装配校验失败");

    let gameContainer = Container::new();
    CommonStart::register_common_beans(&gameContainer);
    GameStart::register_beans(&gameContainer);
    gameContainer
        .validate_wiring()
        .expect("game DI 装配校验失败");
    let playerRequestRegistry = gameContainer
        .resolve::<game::client_message::PlayerRequestRegistry>()
        .expect("未解析到 PlayerRequestRegistry");
    playerRequestRegistry.validate_completeness();

    let shopService: std::sync::Arc<dyn common::service::Service> = gameContainer
        .resolve::<game::modules::shop::ShopService>()
        .expect("未解析到 ShopService");
    assert_eq!(shopService.name(), "ShopService");
}
