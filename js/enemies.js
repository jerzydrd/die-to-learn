import { imgCircle, imgSpikes, imgHeart } from "./assets.js";
import { player } from "./player.js";

export function updateEnemies(dt, level, onHit, onHeartPickup) {
  // Circles
  for (const c of level.circles) {
    c._t += dt * c.move.speed;
    const phase = c._t + c.move.phase;

    c._x = c.x + Math.sin(phase) * c.move.range * c.move.dx;
    c._y = c.y + Math.cos(phase) * c.move.range * c.move.dy;

    const dx = player.x + player.w / 2 - c._x;
    const dy = player.y + player.h / 2 - c._y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < c.r + 10 && !player.invincible) {
      onHit();
    }
  }

  // Spikes
  for (const s of level.spikes) {
    const r = { x: s._x, y: s._y, w: s.w, h: s.h };
    if (!player.invincible && rectsOverlap(player, r)) {
      onHit();
    }
  }

  // Hearts
  for (let i = level.hearts.length - 1; i >= 0; i--) {
    const h = level.hearts[i];
    const dx = player.x + player.w / 2 - h.x;
    const dy = player.y + player.h / 2 - h.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < h.r + 20) {
      level.hearts.splice(i, 1);
      onHeartPickup();
    }
  }
}

export function drawEnemies(ctx, level) {
  for (const s of level.spikes) {
    ctx.drawImage(imgSpikes, s._x, s._y, s.w, s.h);
  }

  for (const c of level.circles) {
    ctx.drawImage(
      imgCircle,
      c._x - c.r,
      c._y - c.r,
      c.r * 2,
      c.r * 2
    );
  }

  for (const h of level.hearts) {
    ctx.drawImage(
      imgHeart,
      h.x - h.r,
      h.y - h.r,
      h.r * 2,
      h.r * 2
    );
  }
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}
