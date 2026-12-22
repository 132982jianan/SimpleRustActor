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
    offset_sender: watch::Sender<i64>,
}

static GLOBAL_CLOCK: Lazy<Arc<GameClock>> = Lazy::new(|| {
    let (offsetSender, mut offsetReceiver) = watch::channel(0i64);
    let gameClock = Arc::new(GameClock {
        offset_millis: AtomicI64::new(0),
        listeners: RwLock::new(Vec::new()),
        offset_sender: offsetSender,
    });
    let clockForTask = gameClock.clone();
    tokio::spawn(async move {
        while offsetReceiver.changed().await.is_ok() {
            let newOffsetMillis = *offsetReceiver.borrow_and_update();
            let gameTimeMillis = clockForTask.now_millis();
            let listenerSnapshot = clockForTask.listeners.read().unwrap().clone();
            for timeListener in listenerSnapshot {
                let listenerName = timeListener.name();
                if let Err(joinError) = tokio::spawn(async move {
                    timeListener
                        .on_game_time_changed(newOffsetMillis, gameTimeMillis)
                        .await;
                })
                .await
                {
                    error!("GameTimeListener {} 执行异常: {:?}", listenerName, joinError);
                }
            }
        }
    });
    gameClock
});

impl GameClock {
    pub const TIMEZONE_NAME: &'static str = "Asia/Shanghai";
    const DAY_KEY_FORMAT: &'static str = "%Y-%m-%d";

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
        self.now_shanghai().format(Self::DAY_KEY_FORMAT).to_string()
    }

    /// 返回指定逻辑毫秒时间戳对应的上海日期字符串 `YYYY-MM-DD`
    pub fn day_key_of(epochMillis: i64) -> String {
        let shanghaiDateTime = DateTime::from_timestamp_millis(epochMillis)
            .unwrap_or_else(Utc::now)
            .with_timezone(&Shanghai);
        shanghaiDateTime.format(Self::DAY_KEY_FORMAT).to_string()
    }

    /// 计算上海逻辑日次日零点对应的毫秒时间戳
    pub fn next_day_zero_millis(&self) -> i64 {
        let shanghaiNow = self.now_shanghai();
        let nextDate = shanghaiNow
            .date_naive()
            .succ_opt()
            .unwrap_or_else(|| shanghaiNow.date_naive());
        Shanghai
            .with_ymd_and_hms(nextDate.year(), nextDate.month(), nextDate.day(), 0, 0, 0)
            .single()
            .map(|dateTime| dateTime.timestamp_millis())
            .unwrap_or_else(|| self.now_millis() + 86_400_000)
    }

    /// 计算上海逻辑下周一零点对应的毫秒时间戳
    pub fn next_monday_zero_millis(&self) -> i64 {
        let shanghaiNow = self.now_shanghai();
        let weekdayNumber = shanghaiNow.weekday().num_days_from_monday() as i64;
        let daysUntilMonday = 7 - weekdayNumber;
        let targetDate = shanghaiNow.date_naive() + chrono::Duration::days(daysUntilMonday);
        Shanghai
            .with_ymd_and_hms(
                targetDate.year(),
                targetDate.month(),
                targetDate.day(),
                0,
                0,
                0,
            )
            .single()
            .map(|dateTime| dateTime.timestamp_millis())
            .unwrap_or_else(|| self.now_millis() + daysUntilMonday * 86_400_000)
    }

    /// 更新逻辑时间偏移（常规调用禁止回退；forceReset=true 允许清零/回退）
    pub fn apply_offset(&self, newOffsetMillis: i64, forceReset: bool) -> Result<i64, String> {
        if newOffsetMillis < 0 {
            return Err(format!("偏移量不能为负数: {newOffsetMillis}"));
        }
        let previousOffsetMillis = self.offset_millis.load(Ordering::Acquire);
        if !forceReset && newOffsetMillis < previousOffsetMillis {
            return Err(format!(
                "禁止逻辑时钟回退（当前 offset={}ms, 目标={}ms）",
                previousOffsetMillis, newOffsetMillis
            ));
        }
        self.offset_millis
            .store(newOffsetMillis, Ordering::Release);
        let _ = self.offset_sender.send(newOffsetMillis);
        info!(
            "分布式逻辑时钟已更新: offset {}ms -> {}ms, dayKey={}",
            previousOffsetMillis,
            newOffsetMillis,
            self.day_key()
        );
        Ok(newOffsetMillis)
    }

    pub fn register_listener(&self, timeListener: Arc<dyn GameTimeListener>) {
        self.listeners.write().unwrap().push(timeListener);
    }
}
