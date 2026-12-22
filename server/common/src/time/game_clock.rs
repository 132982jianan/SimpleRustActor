use crate::time::GameTimeListener;
use chrono::{DateTime, Datelike, TimeZone, Utc};
use chrono_tz::Asia::Shanghai;
use once_cell::sync::Lazy;
use std::sync::atomic::{AtomicI64, Ordering};
use std::sync::{Arc, RwLock};
use tokio::sync::watch;
use tracing::{error, info};

/// 全局分布式逻辑时钟（Asia/Shanghai 业务时区 + watch 合并唤醒监听）
pub struct GameClock {
    offset_millis: AtomicI64,
    listeners: RwLock<Vec<Arc<dyn GameTimeListener>>>,
    tx: watch::Sender<i64>,
}

static GLOBAL_CLOCK: Lazy<Arc<GameClock>> = Lazy::new(|| {
    let (tx, mut rx) = watch::channel(0i64);
    let clock = Arc::new(GameClock {
        offset_millis: AtomicI64::new(0),
        listeners: RwLock::new(Vec::new()),
        tx,
    });
    let clock_for_task = clock.clone();
    tokio::spawn(async move {
        while rx.changed().await.is_ok() {
            let new_offset = *rx.borrow_and_update();
            let game_time = clock_for_task.now_millis();
            let list = clock_for_task.listeners.read().unwrap().clone();
            for listener in list {
                let name = listener.name();
                if let Err(err) = tokio::spawn(async move {
                    listener.on_game_time_changed(new_offset, game_time).await;
                })
                .await
                {
                    error!("GameTimeListener {} 执行异常: {:?}", name, err);
                }
            }
        }
    });
    clock
});

impl GameClock {
    pub fn global() -> &'static Arc<Self> {
        &GLOBAL_CLOCK
    }

    pub fn system_millis() -> i64 {
        Utc::now().timestamp_millis()
    }

    pub fn offset_millis(&self) -> i64 {
        self.offset_millis.load(Ordering::Acquire)
    }

    pub fn now_millis(&self) -> i64 {
        Self::system_millis() + self.offset_millis()
    }

    pub fn now_utc(&self) -> DateTime<Utc> {
        DateTime::from_timestamp_millis(self.now_millis()).unwrap_or_else(Utc::now)
    }

    pub fn now_shanghai(&self) -> DateTime<chrono_tz::Tz> {
        self.now_utc().with_timezone(&Shanghai)
    }

    /// 返回上海逻辑日期字符串 `YYYY-MM-DD`
    pub fn day_key(&self) -> String {
        self.now_shanghai().format("%Y-%m-%d").to_string()
    }

    /// 返回指定逻辑毫秒时间戳对应的上海日期字符串 `YYYY-MM-DD`
    pub fn day_key_of(epoch_millis: i64) -> String {
        let dt = DateTime::from_timestamp_millis(epoch_millis)
            .unwrap_or_else(Utc::now)
            .with_timezone(&Shanghai);
        dt.format("%Y-%m-%d").to_string()
    }

    /// 计算上海逻辑日次日零点对应的毫秒时间戳
    pub fn next_day_zero_millis(&self) -> i64 {
        let sh = self.now_shanghai();
        let next_date = sh.date_naive().succ_opt().unwrap_or_else(|| sh.date_naive());
        Shanghai
            .with_ymd_and_hms(next_date.year(), next_date.month(), next_date.day(), 0, 0, 0)
            .single()
            .map(|dt| dt.timestamp_millis())
            .unwrap_or_else(|| self.now_millis() + 86_400_000)
    }

    /// 计算上海逻辑下周一零点对应的毫秒时间戳
    pub fn next_monday_zero_millis(&self) -> i64 {
        let sh = self.now_shanghai();
        let weekday_num = sh.weekday().num_days_from_monday() as i64;
        let days_until_monday = 7 - weekday_num;
        let target_date = sh.date_naive() + chrono::Duration::days(days_until_monday);
        Shanghai
            .with_ymd_and_hms(
                target_date.year(),
                target_date.month(),
                target_date.day(),
                0,
                0,
                0,
            )
            .single()
            .map(|dt| dt.timestamp_millis())
            .unwrap_or_else(|| self.now_millis() + days_until_monday * 86_400_000)
    }

    /// 更新逻辑时间偏移（常规调用禁止回退；force_reset=true 允许清零/回退）
    pub fn apply_offset(&self, new_offset_millis: i64, force_reset: bool) -> Result<i64, String> {
        if new_offset_millis < 0 {
            return Err(format!("偏移量不能为负数: {new_offset_millis}"));
        }
        let prev = self.offset_millis.load(Ordering::Acquire);
        if !force_reset && new_offset_millis < prev {
            return Err(format!(
                "禁止逻辑时钟回退（当前 offset={}ms, 目标={}ms）",
                prev, new_offset_millis
            ));
        }
        self.offset_millis.store(new_offset_millis, Ordering::Release);
        let _ = self.tx.send(new_offset_millis);
        info!(
            "分布式逻辑时钟已更新: offset {}ms -> {}ms, dayKey={}",
            prev,
            new_offset_millis,
            self.day_key()
        );
        Ok(new_offset_millis)
    }

    pub fn register_listener(&self, listener: Arc<dyn GameTimeListener>) {
        self.listeners.write().unwrap().push(listener);
    }
}
