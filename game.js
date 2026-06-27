const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const totalEl = document.getElementById('total');
const timerEl = document.getElementById('timer');
const winScreen = document.getElementById('win-screen');
const deathScreen = document.getElementById('death-screen');
const finalTimeEl = document.getElementById('final-time');
const restartBtn = document.getElementById('restart-btn');
const deathRestartBtn = document.getElementById('death-restart-btn');

const TILE = 40;
const SPAWN = { col: 2, row: 2 };

const keys = {};
let score = 0;
let startTime = Date.now();
let gameWon = false;
let gameOver = false;

const player = {
  x: SPAWN.col * TILE,
  y: SPAWN.row * TILE,
  w: 28,
  h: 28,
  speed: 4,
  color: '#4fc3f7',
  facing: 'down',
  animFrame: 0,
};

// # = mur, . = sol, ^ = piège
const map = [
  '####################',
  '#.^................#',
  '#..###....###..^...#',
  '#..................#',
  '#....####..........#',
  '#..^...............#',
  '#......###.........#',
  '#............^.....#',
  '#..###.......###...#',
  '#..................#',
  '#....^.....####....#',
  '#..................#',
  '####################',
];

let stars = [];

function getTile(col, row) {
  if (row < 0 || row >= map.length || col < 0 || col >= map[0].length) return '#';
  return map[row][col];
}

function isWall(col, row) {
  return getTile(col, row) === '#';
}

function isTrap(col, row) {
  return getTile(col, row) === '^';
}

function isFloor(col, row) {
  return getTile(col, row) === '.';
}

function isValidStarTile(col, row) {
  if (!isFloor(col, row)) return false;
  if (col === SPAWN.col && row === SPAWN.row) return false;
  return true;
}

function initStars() {
  const fixedPositions = [
    { col: 5, row: 1 },
    { col: 15, row: 1 },
    { col: 8, row: 3 },
    { col: 17, row: 3 },
    { col: 4, row: 5 },
    { col: 12, row: 5 },
    { col: 17, row: 5 },
    { col: 6, row: 9 },
    { col: 14, row: 9 },
    { col: 10, row: 11 },
  ];

  stars = fixedPositions
    .filter(({ col, row }) => isValidStarTile(col, row))
    .map(({ col, row }) => ({ x: col, y: row, collected: false }));

  totalEl.textContent = stars.length;
}

initStars();

function collidesWithWalls(x, y, w, h) {
  const corners = [
    [x, y],
    [x + w - 1, y],
    [x, y + h - 1],
    [x + w - 1, y + h - 1],
  ];
  return corners.some(([cx, cy]) => {
    const col = Math.floor(cx / TILE);
    const row = Math.floor(cy / TILE);
    return isWall(col, row);
  });
}

function drawMap() {
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      const x = col * TILE;
      const y = row * TILE;
      const tile = map[row][col];

      if (tile === '#') {
        ctx.fillStyle = '#2d3561';
        ctx.fillRect(x, y, TILE, TILE);
        ctx.strokeStyle = '#3d4571';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
        ctx.fillStyle = '#1a2040';
        ctx.fillRect(x + 4, y + 4, TILE - 8, TILE - 8);
      } else {
        const shade = (row + col) % 2 === 0 ? '#1e2746' : '#1a2240';
        ctx.fillStyle = shade;
        ctx.fillRect(x, y, TILE, TILE);
      }
    }
  }
}

function drawTraps(time) {
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      if (!isTrap(col, row)) continue;

      const x = col * TILE;
      const y = row * TILE;
      const cx = x + TILE / 2;
      const cy = y + TILE / 2;
      const pulse = Math.sin(time * 0.008) * 2;

      ctx.save();
      ctx.translate(cx, cy);

      ctx.fillStyle = 'rgba(255, 50, 50, 0.15)';
      ctx.fillRect(-TILE / 2, -TILE / 2, TILE, TILE);

      ctx.fillStyle = '#8b0000';
      ctx.beginPath();
      ctx.moveTo(-14, 12);
      ctx.lineTo(14, 12);
      ctx.lineTo(0, -10 - pulse);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-8, 12);
      ctx.lineTo(0, -2 - pulse);
      ctx.lineTo(8, 12);
      ctx.closePath();
      ctx.fillStyle = '#ff3333';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-14, 12);
      ctx.lineTo(-6, 4);
      ctx.lineTo(-10, 12);
      ctx.closePath();
      ctx.fillStyle = '#cc0000';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(14, 12);
      ctx.lineTo(6, 4);
      ctx.lineTo(10, 12);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }
}

function drawStars(time) {
  for (const star of stars) {
    if (star.collected) continue;

    const cx = star.x * TILE + TILE / 2;
    const cy = star.y * TILE + TILE / 2;
    const pulse = Math.sin(time * 0.005) * 3;
    const size = 10 + pulse;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * 0.002);

    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 === 0 ? size : size * 0.4;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();

    ctx.fillStyle = '#ffd700';
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.restore();
  }
}

function drawPlayer() {
  const cx = player.x + player.w / 2;
  const cy = player.y + player.h / 2;

  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = 'rgba(79, 195, 247, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, player.h / 2 + 2, player.w / 2, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = player.color;
  ctx.beginPath();
  ctx.roundRect(-player.w / 2, -player.h / 2, player.w, player.h, 6);
  ctx.fill();

  ctx.fillStyle = '#fff';
  const eyeOffset = 5;
  let ex1 = -eyeOffset, ey1 = -4, ex2 = eyeOffset, ey2 = -4;

  if (player.facing === 'left') { ex1 -= 2; ex2 -= 2; }
  if (player.facing === 'right') { ex1 += 2; ex2 += 2; }
  if (player.facing === 'up') { ey1 -= 3; ey2 -= 3; }
  if (player.facing === 'down') { ey1 += 1; ey2 += 1; }

  ctx.beginPath();
  ctx.arc(ex1, ey1, 3, 0, Math.PI * 2);
  ctx.arc(ex2, ey2, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1565c0';
  ctx.beginPath();
  ctx.arc(ex1, ey1, 1.5, 0, Math.PI * 2);
  ctx.arc(ex2, ey2, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ff8a80';
  ctx.beginPath();
  ctx.arc(0, 4, 4, 0, Math.PI);
  ctx.fill();

  ctx.restore();
}

function updatePlayer() {
  let dx = 0;
  let dy = 0;

  if (keys['ArrowLeft'] || keys['KeyA'] || keys['KeyQ']) { dx = -player.speed; player.facing = 'left'; }
  if (keys['ArrowRight'] || keys['KeyD']) { dx = player.speed; player.facing = 'right'; }
  if (keys['ArrowUp'] || keys['KeyW'] || keys['KeyZ']) { dy = -player.speed; player.facing = 'up'; }
  if (keys['ArrowDown'] || keys['KeyS']) { dy = player.speed; player.facing = 'down'; }

  if (dx !== 0 && dy !== 0) {
    dx *= 0.707;
    dy *= 0.707;
  }

  if (dx !== 0) {
    const newX = player.x + dx;
    if (!collidesWithWalls(newX, player.y, player.w, player.h)) {
      player.x = newX;
    }
  }

  if (dy !== 0) {
    const newY = player.y + dy;
    if (!collidesWithWalls(player.x, newY, player.w, player.h)) {
      player.y = newY;
    }
  }

  if (dx !== 0 || dy !== 0) {
    player.animFrame++;
  }
}

function checkTrapCollision() {
  const px = player.x + player.w / 2;
  const py = player.y + player.h / 2;
  const col = Math.floor(px / TILE);
  const row = Math.floor(py / TILE);

  if (isTrap(col, row)) {
    die();
  }
}

function die() {
  gameOver = true;
  deathScreen.classList.remove('hidden');
}

function checkStarCollisions() {
  const px = player.x + player.w / 2;
  const py = player.y + player.h / 2;

  for (const star of stars) {
    if (star.collected) continue;

    const sx = star.x * TILE + TILE / 2;
    const sy = star.y * TILE + TILE / 2;
    const dist = Math.hypot(px - sx, py - sy);

    if (dist < TILE * 0.5) {
      star.collected = true;
      score++;
      scoreEl.textContent = score;

      if (score === stars.length) {
        gameWon = true;
        finalTimeEl.textContent = formatTime(Date.now() - startTime);
        winScreen.classList.remove('hidden');
      }
    }
  }
}

function formatTime(ms) {
  const sec = Math.floor(ms / 1000);
  const min = Math.floor(sec / 60);
  return `${min}:${String(sec % 60).padStart(2, '0')}`;
}

function updateTimer() {
  if (!gameWon && !gameOver) {
    timerEl.textContent = formatTime(Date.now() - startTime);
  }
}

function gameLoop(time) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawMap();
  drawTraps(time);
  drawStars(time);
  drawPlayer();

  if (!gameWon && !gameOver) {
    updatePlayer();
    checkTrapCollision();
    checkStarCollisions();
    updateTimer();
  }

  requestAnimationFrame(gameLoop);
}

function resetGame() {
  player.x = SPAWN.col * TILE;
  player.y = SPAWN.row * TILE;
  player.facing = 'down';
  score = 0;
  gameWon = false;
  gameOver = false;
  startTime = Date.now();
  scoreEl.textContent = '0';
  timerEl.textContent = '0:00';
  winScreen.classList.add('hidden');
  deathScreen.classList.add('hidden');

  initStars();
}

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

restartBtn.addEventListener('click', resetGame);
deathRestartBtn.addEventListener('click', resetGame);

canvas.addEventListener('click', () => canvas.focus());
canvas.setAttribute('tabindex', '0');
canvas.focus();

requestAnimationFrame(gameLoop);
