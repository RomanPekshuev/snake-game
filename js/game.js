const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');

const TILE = 20;
const COLS = canvas.width / TILE;   // 20
const ROWS = canvas.height / TILE;  // 20
const SPEED = 110;

let snake, direction, nextDirection, food, score, best, paused, gameOver, loopId;

best = parseInt(localStorage.getItem('snakeBest') || '0', 10);
bestEl.textContent = best;

function init() {
  snake = [
    { x: 10, y: 10 },
    { x: 9,  y: 10 },
    { x: 8,  y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  paused = false;
  gameOver = false;
  scoreEl.textContent = score;
  placeFood();
  draw();
}

function placeFood() {
  while (true) {
    const x = Math.floor(Math.random() * COLS);
    const y = Math.floor(Math.random() * ROWS);
    if (!snake.some(s => s.x === x && s.y === y)) {
      food = { x, y };
      return;
    }
  }
}

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();

  if (key === ' ') {
    e.preventDefault();
    if (gameOver) {
      init();
      startLoop();
      return;
    }
    paused = !paused;
    return;
  }

  if (paused || gameOver) return;

  if (key === 'arrowup'    || key === 'w') setDir(0, -1);
  if (key === 'arrowdown'  || key === 's') setDir(0,  1);
  if (key === 'arrowleft'  || key === 'a') setDir(-1, 0);
  if (key === 'arrowright' || key === 'd') setDir(1,  0);
});

function setDir(x, y) {
  if (direction.x + x === 0 && direction.y + y === 0) return;
  nextDirection = { x, y };
}

function step() {
  if (paused || gameOver) return;

  direction = nextDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  if (head.x < 0) head.x = COLS - 1;
  if (head.x >= COLS) head.x = 0;
  if (head.y < 0) head.y = ROWS - 1;
  if (head.y >= ROWS) head.y = 0;

  if (snake.some(s => s.x === head.x && s.y === head.y)) {
    return endGame();
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    if (score > best) {
      best = score;
      bestEl.textContent = best;
      localStorage.setItem('snakeBest', best);
    }
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function endGame() {
  gameOver = true;
  drawGameOver();
}

function startLoop() {
  clearInterval(loopId);
  loopId = setInterval(step, SPEED);
}

function draw() {
  // Фон
  ctx.fillStyle = '#0b0b1f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  for (let i = 0; i <= COLS; i++) {
    ctx.beginPath();
    ctx.moveTo(i * TILE, 0);
    ctx.lineTo(i * TILE, canvas.height);
    ctx.stroke();
  }
  for (let j = 0; j <= ROWS; j++) {
    ctx.beginPath();
    ctx.moveTo(0, j * TILE);
    ctx.lineTo(canvas.width, j * TILE);
    ctx.stroke();
  }

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(food.x * TILE + 2, food.y * TILE + 2, TILE - 4, TILE - 4);

  snake.forEach((seg, i) => {
    ctx.fillStyle = i === 0 ? '#4ade80' : '#22c55e';
    ctx.fillRect(seg.x * TILE + 1, seg.y * TILE + 1, TILE - 2, TILE - 2);
  });

  if (paused) {
    ctx.fillStyle = 'rgba(11, 11, 31, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 32px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ПАУЗА', canvas.width / 2, canvas.height / 2);
  }
}

function drawGameOver() {
  ctx.fillStyle = 'rgba(11, 11, 31, 0.8)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#ef4444';
  ctx.font = 'bold 36px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ИГРА ОКОНЧЕНА', canvas.width / 2, canvas.height / 2 - 10);

  ctx.fillStyle = '#e0e0ff';
  ctx.font = '18px Segoe UI, sans-serif';
  ctx.fillText(`Счёт: ${score}   Рекорд: ${best}`, canvas.width / 2, canvas.height / 2 + 25);
  ctx.fillText('Пробел — начать заново', canvas.width / 2, canvas.height / 2 + 55);
}

init();
startLoop();