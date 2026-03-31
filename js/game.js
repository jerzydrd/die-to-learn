import { ctx, imgBg, imgTile, imgFlag, jumpSound, dieSound } from "./assets.js";
import { CANVAS_WIDTH, CANVAS_HEIGHT, FRAME_W, FRAME_H, MAX_ROUNDS, JUMP_POWER } from "./config.js";
import { player, updatePlayer, updatePlayerAnimation, drawPlayer, resetPlayer, startPlayerBlink } from "./player.js";
import { getLevel } from "./level.js";
import { updateEnemies, drawEnemies } from "./enemies.js";
import { loadVocab, isQuizTurn, markQuizNeeded, nextWord } from "./vocab.js";
import { initUI, updateHud, isModalOpen, soundEnabled, showMemorize, showQuiz } from "./ui.js";

let round = 1;
let deaths = 0;

const input = {
  left: false,
  right: false,
  jumpPressed: false
};

// DOUBLE JUMP
let jumpsLeft = 2;
let prevJumpPressed = false;

// PARTICLES
const particles = [];

function spawnDeathExplosion(x, y) {
  for (let i = 0; i < 40; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 150 + Math.random() * 200;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.5 + Math.random() * 0.3,
      size: 3 + Math.random() * 3,
      color: `hsl(${Math.random() * 40}, 80%, 60%)`
    });
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 600 * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

function drawParticles() {
  for (const p of particles) {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
}

// INPUT
document.addEventListener("keydown", e => {
  if (e.code === "KeyA") input.left = true;
  if (e.code === "KeyD") input.right = true;
  if (e.code === "Space" || e.code === "KeyW") input.jumpPressed = true;
});

document.addEventListener("keyup", e => {
  if (e.code === "KeyA") input.left = false;
  if (e.code === "KeyD") input.right = false;
  if (e.code === "Space" || e.code === "KeyW") input.jumpPressed = false;
});

function playJump() {
  if (soundEnabled) jumpSound.play();
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w &&
         a.x + a.w > b.x &&
         a.y < b.y + b.h &&
         a.y + a.h > b.y;
}

function handleFlagReached() {
  round++;
  if (round > MAX_ROUNDS) round = 1;
  updateHud(round, deaths);
  resetPlayer();
}

function handleDeath() {
  deaths++;
  if (soundEnabled) dieSound.play();
  updateHud(round, deaths);

  document.body.classList.add("shake");
  setTimeout(() => document.body.classList.remove("shake"), 400);

  spawnDeathExplosion(player.x + player.w / 2, player.y + player.h / 2);

  if (deaths >= 3) {
    round = 1;
    deaths = 0;
    updateHud(round, deaths);
    resetPlayer();
    startPlayerBlink();
    return;
  }

  if (!isQuizTurn()) {
    markQuizNeeded();
    showMemorize(() => {
      resetPlayer();
      startPlayerBlink();
    });
  } else {
    showQuiz(() => {
      nextWord();
      resetPlayer();
      startPlayerBlink();
    });
  }
}

// FLAG ANIMATION
let flagFrame = 0;
let flagTimer = 0;
let bobTime = 0;

const FLAG_W = 24;
const FLAG_H = 24;
const FLAG_FRAMES = 4;
const FLAG_SPEED = 8;

function updateFlag(dt, flag) {
  flagTimer += dt * FLAG_SPEED;
  if (flagTimer >= 1) {
    flagTimer = 0;
    flagFrame = (flagFrame + 1) % FLAG_FRAMES;
  }

  bobTime += dt;
  flag.y = flag.baseY + Math.sin(bobTime * 2) * 4;
}

function drawFlag(flag) {
  const sx = flagFrame * FLAG_W;
  ctx.drawImage(imgFlag, sx, 0, FLAG_W, FLAG_H, flag.x, flag.y, flag.w, flag.h);
}

function drawLevel(level) {
  if (imgBg.complete) ctx.drawImage(imgBg, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  else {
    ctx.fillStyle = "#222";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  for (const p of level.platforms) {
    const cols = Math.ceil(p.w / FRAME_W);
    const rows = Math.ceil(p.h / FRAME_H);

    for (let ry = 0; ry < rows; ry++) {
      for (let cx = 0; cx < cols; cx++) {
        const dx = p.x + cx * FRAME_W;
        const dy = p.y + ry * FRAME_H;
        const dw = Math.min(FRAME_W, p.x + p.w - dx);
        const dh = Math.min(FRAME_H, p.y + p.h - dy);
        ctx.drawImage(imgTile, 0, 0, FRAME_W, FRAME_H, dx, dy, dw, dh);
      }
    }
  }
}

// MAIN LOOP
let last = performance.now();

function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  const level = getLevel(round);

  if (!isModalOpen()) {

    // RESET JUMPS ON GROUND
    if (player.onGround) {
      jumpsLeft = 2;
    }

    // DOUBLE JUMP (edge trigger)
    if (input.jumpPressed && !prevJumpPressed && jumpsLeft > 0) {
      player.vy = -JUMP_POWER;
      playJump();
      jumpsLeft--;
    }

    updatePlayer(dt, input);

    // PLATFORM COLLISION
    player.onGround = false;
    for (const p of level.platforms) {
      if (rectsOverlap(player, p)) {
        const prevY = player.y - player.vy * dt;
        const prevBottom = prevY + player.h;

        if (player.vy > 0 && prevBottom <= p.y + 6) {
          player.y = p.y - player.h;
          player.vy = 0;
          player.onGround = true;
        }
      }
    }

    if (player.y > CANVAS_HEIGHT + 200) handleDeath();

    updateEnemies(dt, level, handleDeath, () => {
      if (deaths > 0) {
        deaths--;
        updateHud(round, deaths);
      }
    });

    if (rectsOverlap(player, level.flag)) handleFlagReached();

    updatePlayerAnimation(dt);
    updateFlag(dt, level.flag);
  }

  drawLevel(level);
  drawEnemies(ctx, level);
  drawFlag(level.flag);
  drawPlayer(ctx);
  updateParticles(dt);
  drawParticles();

  prevJumpPressed = input.jumpPressed;

  requestAnimationFrame(loop);
}

async function start() {
  initUI();
  await loadVocab();
  updateHud(round, deaths);
  resetPlayer();
  requestAnimationFrame(loop);
}

start();
