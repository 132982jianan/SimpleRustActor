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

    pub fn route(mut self, method: &str, path: &str, handler: MethodRouter) -> Self {
        let key = (method.to_ascii_uppercase(), path.to_string());
        assert!(
            self.seen.insert(key.clone()),
            "检测到重复注册 HTTP 路由: {} {}",
            key.0,
            key.1
        );
        self.router = self.router.route(path, handler);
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
