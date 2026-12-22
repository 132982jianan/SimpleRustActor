use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NacosConfig {
    pub host: String,
    pub port: u16,
    pub namespace: String,
    pub group: String,
    pub username: String,
    pub password: String,
}

impl NacosConfig {
    pub fn server_addr(&self) -> String {
        format!("{}:{}", self.host, self.port)
    }

    pub fn grpc_port(&self) -> u16 {
        self.port + 1000
    }
}
