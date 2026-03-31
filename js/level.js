import { SPIKE_W, SPIKE_H, CIRCLE_RADIUS, HEART_RADIUS, MAX_ROUNDS } from "./config.js";

function mkPlatform(x, y, w, h) {
  return { x, y, w, h };
}

function mkSpike(p) {
  return {
    x: p.x + p.w - SPIKE_W,
    y: p.y - SPIKE_H,
    w: SPIKE_W,
    h: SPIKE_H,
    _x: p.x + p.w - SPIKE_W,
    _y: p.y - SPIKE_H
  };
}

function mkCircle(x, y, diff) {
  return {
    x, y,
    r: CIRCLE_RADIUS,
    _x: x,
    _y: y,
    move: {
      dx: Math.random() < 0.5 ? 1 : -1,
      dy: Math.random() < 0.5 ? 1 : -1,
      range: 40 + diff * 10,
      speed: 0.8 + diff * 0.15,
      phase: Math.random() * Math.PI * 2
    },
    _t: 0
  };
}

const levels = [];

for (let i = 1; i <= MAX_ROUNDS; i++) {
  const diff = i;

  const platforms = [
    mkPlatform(0, 450, 900, 50),
    mkPlatform(150, 380, 120, 20),
    mkPlatform(350, 330, 120, 20),
    mkPlatform(550, 280, 120, 20),
    mkPlatform(750, 230, 120, 20)
  ];

  const spikes = [];
  const circles = [];
  const hearts = [];

  const groundCount = 3 + Math.floor(diff * 0.7);
  for (let s = 0; s < groundCount; s++) {
    const sx = 200 + s * (70 - diff * 2);
    const sy = 430;
    spikes.push({ x: sx, y: sy, w: SPIKE_W, h: SPIKE_H, _x: sx, _y: sy });
  }

  for (const p of platforms) {
    if (p !== platforms[0] && Math.random() < 0.5 + diff * 0.05) {
      spikes.push(mkSpike(p));
    }
  }

  const circleCount = 1 + Math.floor(diff * 0.5);
  for (let c = 0; c < circleCount; c++) {
    const x = 200 + Math.random() * 600;
    const y = 200 + Math.random() * 200;
    circles.push(mkCircle(x, y, diff));
  }

  if (Math.random() < 0.4) {
    hearts.push({
      x: 200 + Math.random() * 600,
      y: 150 + Math.random() * 200,
      r: HEART_RADIUS
    });
  }

  const flag = { x: 820, y: 120, baseY: 120, w: 24, h: 24 };

  levels.push({ platforms, spikes, circles, hearts, flag });
}

export function getLevel(round) {
  return levels[round - 1];
}
