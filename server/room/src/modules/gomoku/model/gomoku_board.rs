use common::proto::proto::GomokuPieceColor;

/// 经典五子棋纯内存棋盘状态机（15x15 无禁手，五连即胜，满盘判和）
#[derive(Clone, Debug)]
pub struct GomokuBoard {
    size: i32,
    cells: Vec<i32>,
    total_steps: i32,
}

impl GomokuBoard {
    pub fn new(size: i32) -> Self {
        let len = (size * size) as usize;
        Self {
            size,
            cells: vec![GomokuPieceColor::GomokuPieceNone as i32; len],
            total_steps: 0,
        }
    }

    pub fn size(&self) -> i32 {
        self.size
    }

    pub fn cells(&self) -> &[i32] {
        &self.cells
    }

    pub fn total_steps(&self) -> i32 {
        self.total_steps
    }

    pub fn in_bounds(&self, x: i32, y: i32) -> bool {
        x >= 0 && x < self.size && y >= 0 && y < self.size
    }

    pub fn get(&self, x: i32, y: i32) -> i32 {
        self.cells[(y * self.size + x) as usize]
    }

    pub fn place(&mut self, x: i32, y: i32, color: GomokuPieceColor) -> i32 {
        let idx = (y * self.size + x) as usize;
        self.cells[idx] = color as i32;
        self.total_steps += 1;
        self.total_steps
    }

    pub fn is_full(&self) -> bool {
        self.total_steps >= self.size * self.size
    }

    /// 校验在 (x, y) 落下指定颜色棋子后是否达成五子连珠（横、竖、正斜、反斜四个方向）
    pub fn check_five_in_row(&self, x: i32, y: i32, color: GomokuPieceColor) -> bool {
        let target = color as i32;
        let dirs = [(1, 0), (0, 1), (1, 1), (1, -1)];
        for (dx, dy) in dirs {
            let mut count = 1;
            let mut cx = x + dx;
            let mut cy = y + dy;
            while self.in_bounds(cx, cy) && self.get(cx, cy) == target {
                count += 1;
                cx += dx;
                cy += dy;
            }
            let mut cx = x - dx;
            let mut cy = y - dy;
            while self.in_bounds(cx, cy) && self.get(cx, cy) == target {
                count += 1;
                cx -= dx;
                cy -= dy;
            }
            if count >= 5 {
                return true;
            }
        }
        false
    }
}
