use common::proto::proto::GomokuPieceColor;

/// 经典五子棋纯内存棋盘状态机（15x15 无禁手，五连即胜，满盘判和）
#[derive(Clone, Debug)]
pub struct GomokuBoard {
    size: i32,
    cells: Vec<i32>,
    total_steps: i32,
}

impl GomokuBoard {
    pub fn new(boardSize: i32) -> Self {
        let cellCount = (boardSize * boardSize) as usize;
        Self {
            size: boardSize,
            cells: vec![GomokuPieceColor::GomokuPieceNone as i32; cellCount],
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

    pub fn in_bounds(&self, columnIndex: i32, rowIndex: i32) -> bool {
        columnIndex >= 0 && columnIndex < self.size && rowIndex >= 0 && rowIndex < self.size
    }

    pub fn get(&self, columnIndex: i32, rowIndex: i32) -> i32 {
        self.cells[(rowIndex * self.size + columnIndex) as usize]
    }

    pub fn place(&mut self, columnIndex: i32, rowIndex: i32, pieceColor: GomokuPieceColor) -> i32 {
        let cellIndex = (rowIndex * self.size + columnIndex) as usize;
        self.cells[cellIndex] = pieceColor as i32;
        self.total_steps += 1;
        self.total_steps
    }

    pub fn is_full(&self) -> bool {
        self.total_steps >= self.size * self.size
    }

    /// 校验在 (columnIndex, rowIndex) 落下指定颜色棋子后是否达成五子连珠（横、竖、正斜、反斜四个方向）
    pub fn check_five_in_row(
        &self,
        columnIndex: i32,
        rowIndex: i32,
        pieceColor: GomokuPieceColor,
    ) -> bool {
        let targetColor = pieceColor as i32;
        let directions = [(1, 0), (0, 1), (1, 1), (1, -1)];
        for (deltaColumn, deltaRow) in directions {
            let mut connectedCount = 1;
            let mut currentColumn = columnIndex + deltaColumn;
            let mut currentRow = rowIndex + deltaRow;
            while self.in_bounds(currentColumn, currentRow)
                && self.get(currentColumn, currentRow) == targetColor
            {
                connectedCount += 1;
                currentColumn += deltaColumn;
                currentRow += deltaRow;
            }
            let mut currentColumn = columnIndex - deltaColumn;
            let mut currentRow = rowIndex - deltaRow;
            while self.in_bounds(currentColumn, currentRow)
                && self.get(currentColumn, currentRow) == targetColor
            {
                connectedCount += 1;
                currentColumn -= deltaColumn;
                currentRow -= deltaRow;
            }
            if connectedCount >= 5 {
                return true;
            }
        }
        false
    }
}
