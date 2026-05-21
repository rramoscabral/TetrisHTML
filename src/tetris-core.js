export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;
export const CELL_SIZE = 30;

const SHAPES = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ],
  O: [
    [1, 1],
    [1, 1]
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0]
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0]
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0]
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0]
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0]
  ]
};

const COLORS = {
  I: "#38bdf8",
  O: "#facc15",
  T: "#c084fc",
  S: "#4ade80",
  Z: "#fb7185",
  J: "#60a5fa",
  L: "#fb923c"
};

function cloneMatrix(matrix) {
  return matrix.map((row) => [...row]);
}

function createBoard() {
  return Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(null));
}

function rotateMatrix(matrix) {
  return matrix[0].map((_, columnIndex) =>
    matrix.map((row) => row[columnIndex]).reverse()
  );
}

export class TetrisGame {
  constructor(random = Math.random) {
    this.random = random;
    this.reset();
  }

  reset() {
    this.board = createBoard();
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.gameOver = false;
    this.bag = [];
    this.nextType = this.drawType();
    this.spawnPiece();
  }

  get dropInterval() {
    return Math.max(120, 800 - (this.level - 1) * 70);
  }

  drawType() {
    if (this.bag.length === 0) {
      this.bag = Object.keys(SHAPES)
        .map((type) => ({ type, weight: this.random() }))
        .sort((left, right) => left.weight - right.weight)
        .map((entry) => entry.type);
    }

    return this.bag.pop();
  }

  createPiece(type) {
    const matrix = cloneMatrix(SHAPES[type]);
    return {
      type,
      matrix,
      x: Math.floor((BOARD_WIDTH - matrix[0].length) / 2),
      y: 0
    };
  }

  spawnPiece() {
    this.current = this.createPiece(this.nextType);
    this.nextType = this.drawType();

    if (this.hasCollision(this.current.matrix, this.current.x, this.current.y)) {
      this.gameOver = true;
    }
  }

  hasCollision(matrix, offsetX, offsetY) {
    return matrix.some((row, y) =>
      row.some((cell, x) => {
        if (!cell) {
          return false;
        }

        const boardX = offsetX + x;
        const boardY = offsetY + y;

        if (boardX < 0 || boardX >= BOARD_WIDTH || boardY >= BOARD_HEIGHT) {
          return true;
        }

        return boardY >= 0 && this.board[boardY][boardX] !== null;
      })
    );
  }

  move(deltaX) {
    if (this.gameOver) {
      return false;
    }

    const nextX = this.current.x + deltaX;
    if (this.hasCollision(this.current.matrix, nextX, this.current.y)) {
      return false;
    }

    this.current.x = nextX;
    return true;
  }

  rotate() {
    if (this.gameOver) {
      return false;
    }

    const rotated = rotateMatrix(this.current.matrix);
    for (const kick of [0, -1, 1, -2, 2]) {
      const nextX = this.current.x + kick;
      if (!this.hasCollision(rotated, nextX, this.current.y)) {
        this.current.matrix = rotated;
        this.current.x = nextX;
        return true;
      }
    }

    return false;
  }

  softDrop() {
    if (this.gameOver) {
      return false;
    }

    const nextY = this.current.y + 1;
    if (!this.hasCollision(this.current.matrix, this.current.x, nextY)) {
      this.current.y = nextY;
      return true;
    }

    this.lockPiece();
    return false;
  }

  hardDrop() {
    if (this.gameOver) {
      return;
    }

    while (this.softDrop()) {
      continue;
    }
  }

  lockPiece() {
    this.current.matrix.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (!cell) {
          return;
        }

        const boardY = this.current.y + y;
        const boardX = this.current.x + x;

        if (boardY >= 0) {
          this.board[boardY][boardX] = this.current.type;
        }
      });
    });

    this.clearLines();
    this.spawnPiece();
  }

  clearLines() {
    let cleared = 0;

    for (let rowIndex = BOARD_HEIGHT - 1; rowIndex >= 0; rowIndex -= 1) {
      if (this.board[rowIndex].every((cell) => cell !== null)) {
        this.board.splice(rowIndex, 1);
        this.board.unshift(Array(BOARD_WIDTH).fill(null));
        cleared += 1;
        rowIndex += 1;
      }
    }

    if (!cleared) {
      return;
    }

    this.lines += cleared;
    this.level = Math.floor(this.lines / 10) + 1;
    this.score += [0, 100, 300, 500, 800][cleared] * this.level;
  }

  tick() {
    this.softDrop();
  }

  getBoardState() {
    const snapshot = this.board.map((row) => [...row]);

    this.current.matrix.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (!cell) {
          return;
        }

        const boardY = this.current.y + y;
        const boardX = this.current.x + x;

        if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
          snapshot[boardY][boardX] = this.current.type;
        }
      });
    });

    return snapshot;
  }

  getColor(cell) {
    return cell ? COLORS[cell] : "#0f172a";
  }
}
