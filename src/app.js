import { BOARD_HEIGHT, BOARD_WIDTH, CELL_SIZE, TetrisGame } from "./tetris-core.js";

const canvas = document.querySelector("#board");
const context = canvas.getContext("2d");
const scoreNode = document.querySelector("#score");
const linesNode = document.querySelector("#lines");
const levelNode = document.querySelector("#level");
const statusNode = document.querySelector("#status");
const restartButton = document.querySelector("#restart");

const game = new TetrisGame();

let lastTime = 0;
let dropAccumulator = 0;

function drawCell(x, y, fillStyle) {
  context.fillStyle = fillStyle;
  context.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1);
}

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);

  const snapshot = game.getBoardState();
  for (let y = 0; y < BOARD_HEIGHT; y += 1) {
    for (let x = 0; x < BOARD_WIDTH; x += 1) {
      drawCell(x, y, game.getColor(snapshot[y][x]));
    }
  }

  scoreNode.textContent = String(game.score);
  linesNode.textContent = String(game.lines);
  levelNode.textContent = String(game.level);
  statusNode.textContent = game.gameOver ? "Fim de jogo" : "Em jogo";
}

function frame(timestamp) {
  const elapsed = timestamp - lastTime;
  lastTime = timestamp;
  dropAccumulator += elapsed;

  if (!game.gameOver && dropAccumulator >= game.dropInterval) {
    game.tick();
    dropAccumulator = 0;
  }

  draw();
  requestAnimationFrame(frame);
}

document.addEventListener("keydown", (event) => {
  if (game.gameOver) {
    return;
  }

  if (event.key === "ArrowLeft") {
    game.move(-1);
  } else if (event.key === "ArrowRight") {
    game.move(1);
  } else if (event.key === "ArrowUp") {
    game.rotate();
  } else if (event.key === "ArrowDown") {
    game.softDrop();
  } else if (event.key === " ") {
    event.preventDefault();
    game.hardDrop();
  }
});

restartButton.addEventListener("click", () => {
  game.reset();
  dropAccumulator = 0;
  draw();
});

draw();
requestAnimationFrame(frame);
