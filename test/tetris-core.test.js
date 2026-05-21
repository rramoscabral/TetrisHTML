import test from "node:test";
import assert from "node:assert/strict";

import { BOARD_HEIGHT, BOARD_WIDTH, TetrisGame } from "../src/tetris-core.js";

test("spawns a piece inside the board", () => {
  const game = new TetrisGame(() => 0.2);

  assert.equal(game.gameOver, false);
  assert.ok(game.current.x >= 0);
  assert.ok(game.current.x < BOARD_WIDTH);
  assert.equal(game.current.y, 0);
});

test("prevents movement outside the board", () => {
  const game = new TetrisGame(() => 0.2);

  for (let attempt = 0; attempt < BOARD_WIDTH; attempt += 1) {
    game.move(-1);
  }

  assert.equal(game.move(-1), false);
  assert.ok(game.current.x >= 0);
});

test("clears a completed line and increases score", () => {
  const game = new TetrisGame(() => 0.2);

  game.board[BOARD_HEIGHT - 1] = Array(BOARD_WIDTH).fill("I");
  game.clearLines();

  assert.equal(game.lines, 1);
  assert.equal(game.score, 100);
  assert.deepEqual(game.board[0], Array(BOARD_WIDTH).fill(null));
});

test("locks piece when hard dropping", () => {
  const game = new TetrisGame(() => 0.2);
  const typeBeforeDrop = game.current.type;

  game.hardDrop();

  const occupiedCells = game.board.flat().filter((cell) => cell === typeBeforeDrop).length;
  assert.ok(occupiedCells > 0);
});
