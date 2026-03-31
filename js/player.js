import { imgIdle, imgRun, imgJump, imgFall } from "./assets.js";
import { GRAVITY, MOVE_SPEED, PLAYER_SCALE, FRAME_W, FRAME_H } from "./config.js";

export const player = {
  x: 100,
  y: 300,
  w: FRAME_W * PLAYER_SCALE,
  h: FRAME_H * PLAYER_SCALE,
  vx: 0,
  vy: 0,
  onGround: false,
  frame: 0,
  frameTimer: 0,
  alpha: 1,
  invincible: false,
  state: "idle"
};

export function resetPlayer() {
  player.x = 100;
  player.y = 300;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;
  player.alpha = 1;
  player.invincible = false;
  player.state = "idle";
}

export function updatePlayer(dt, input) {
  player.vx = 0;
  if (input.left) player.vx = -MOVE_SPEED;
  if (input.right) player.vx = MOVE_SPEED;

  player.vy += GRAVITY * dt;

  player.x += player.vx * dt;
  player.y += player.vy * dt;

  if (!player.onGround) {
    player.state = player.vy < 0 ? "jump" : "fall";
  } else if (player.vx !== 0) {
    player.state = "run";
  } else {
    player.state = "idle";
  }
}

export function updatePlayerAnimation(dt) {
  player.frameTimer += dt;
  const speed = player.state === "run" ? 0.08 : 0.12;

  if (player.frameTimer >= speed) {
    player.frameTimer = 0;
    player.frame = (player.frame + 1) % 4;
  }
}

export function drawPlayer(ctx) {
  let img = imgIdle;
  if (player.state === "run") img = imgRun;
  else if (player.state === "jump") img = imgJump;
  else if (player.state === "fall") img = imgFall;

  const sx = player.frame * FRAME_W;

  ctx.save();
  ctx.globalAlpha = player.alpha;
  ctx.drawImage(img, sx, 0, FRAME_W, FRAME_H, player.x, player.y, player.w, player.h);
  ctx.restore();
}

export function startPlayerBlink() {
  player.invincible = true;
  let t = 0;

  const blink = () => {
    t++;
    player.alpha = t % 2 === 0 ? 0.3 : 1;

    if (t < 20) requestAnimationFrame(blink);
    else {
      player.alpha = 1;
      player.invincible = false;
    }
  };

  blink();
}
