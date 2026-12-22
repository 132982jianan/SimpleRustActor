use axum::routing::MethodRouter;
use axum::Router;
use std::collections::HashSet;

/// 类型化 HTTP 路由注册器（启动期强制校验重复路由）
pub struct HttpRouteRegistry {
    seen: HashSet<(String, String)>,
    router: Router,
}

impl HttpRouteRegistry {
    pub fn new() -> Self {
        Self {
            seen: HashSet::new(),
            router: Router::new(),
        }
    }

    pub fn route(
        mut self,
        httpMethod: &str,
        routePath: &str,
        routeHandler: MethodRouter,
    ) -> Self {
        let routeKey = (httpMethod.to_ascii_uppercase(), routePath.to_string());
        assert!(
            self.seen.insert(routeKey.clone()),
            "检测到重复注册 HTTP 路由: {} {}",
            routeKey.0,
            routeKey.1
        );
        self.router = self.router.route(routePath, routeHandler);
        self
    }

    pub fn into_router(self) -> Router {
        self.router
    }
}

impl Default for HttpRouteRegistry {
    fn default() -> Self {
        Self::new()
    }
}
