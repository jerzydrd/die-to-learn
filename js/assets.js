import { CANVAS_WIDTH, CANVAS_HEIGHT } from "./config.js";

export const canvas = document.getElementById("game");
export const ctx = canvas.getContext("2d");
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

function loadImage(src) {
  const img = new Image();
  img.src = "assets/" + src;
  return img;
}

export const imgIdle = loadImage("idle.png");
export const imgRun = loadImage("run.png");
export const imgJump = loadImage("jump.png");
export const imgFall = loadImage("fall.png");

export const imgBg = loadImage("Background.png");
export const imgTile = loadImage("Tile_01.png");

export const imgFlag = loadImage("Money.png");

export const imgCircle = loadImage("circle.png");
export const imgSpikes = loadImage("spikes.png");
export const imgHeart = loadImage("heart.png");

export const bgm = document.getElementById("bgm");
export const jumpSound = document.getElementById("jumpSound");
export const dieSound = document.getElementById("dieSound");

document.addEventListener("click", () => {
  if (bgm.paused) bgm.play().catch(() => {});
}, { once: true });
