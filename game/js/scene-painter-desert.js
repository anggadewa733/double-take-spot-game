// Desert Oasis backdrop: a huge low sun over banded dunes, pyramid
// silhouettes on the horizon, a turquoise oasis pool in the foreground
// and heat-haze stripes so no corner of the panel ever sits empty.

import { paintCircle, paintEllipse, paintTriangle } from './prop-painters.js';

export const DESERT_PROPS = [
  'cactus', 'cactus', 'palm', 'palm', 'pyramid', 'stall', 'flag',
  'lantern', 'cat', 'bird', 'umbrella', 'gift', 'star',
];

export const DESERT_PALETTE = [
  ['#e76f51', '#ffd166'], ['#2a9d8f', '#f4a261'], ['#e9c46a', '#e76f51'],
  ['#118ab2', '#ffd166'], ['#ef476f', '#fee440'], ['#06d6a0', '#118ab2'],
  ['#f15bb5', '#ffd166'], ['#9b5de5', '#fee440'], ['#ff8c42', '#2a9d8f'],
  ['#00bbf9', '#e76f51'],
];

function paintDuneBand(ctx, width, y, amplitude, color, rng) {
  ctx.beginPath();
  ctx.moveTo(-8, y);
  const segments = 5;
  for (let i = 0; i < segments; i += 1) {
    const x0 = (i / segments) * width;
    const x1 = ((i + 1) / segments) * width;
    ctx.quadraticCurveTo(
      (x0 + x1) / 2, y - amplitude * rng.range(0.7, 1.3),
      x1 + 8, y + rng.range(-4, 4),
    );
  }
  ctx.lineTo(width + 8, y + 400);
  ctx.lineTo(-8, y + 400);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function paintDesertBackground(ctx, width, height, rng) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#ff9e5e');
  sky.addColorStop(0.42, '#ffc46b');
  sky.addColorStop(0.72, '#ffe3a3');
  sky.addColorStop(1, '#f7c873');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // The big low sun with a halo, parked upper-left.
  paintCircle(ctx, width * 0.2, height * 0.24, 86, 'rgba(255,214,120,0.45)');
  paintCircle(ctx, width * 0.2, height * 0.24, 58, '#fff3c4');
  paintCircle(ctx, width * 0.2, height * 0.24, 46, '#ffd166');

  // Heat-haze bands and drifting sand sparkles across the sky.
  for (let i = 0; i < 7; i += 1) {
    ctx.fillStyle = `rgba(255,246,232,${0.1 + i * 0.02})`;
    ctx.fillRect(0, height * (0.08 + i * 0.09), width, 5);
  }
  for (let i = 0; i < 90; i += 1) {
    paintCircle(ctx, rng.range(0, width), rng.range(0, height * 0.66),
      rng.range(0.8, 2.4), 'rgba(255,246,232,0.85)');
  }

  // Pyramid silhouettes on the horizon, one with a gilded cap.
  const horizon = height * 0.68;
  paintTriangle(ctx, width * 0.78, horizon - 128, width * 0.6, horizon,
    width * 0.96, horizon, '#c97b4a');
  paintTriangle(ctx, width * 0.78, horizon - 128, width * 0.78, horizon,
    width * 0.96, horizon, '#b4653a');
  paintTriangle(ctx, width * 0.78, horizon - 128, width * 0.745, horizon - 102,
    width * 0.815, horizon - 102, '#ffd166');
  paintTriangle(ctx, width * 0.47, horizon - 78, width * 0.34, horizon,
    width * 0.6, horizon, '#d98d54');
  paintTriangle(ctx, width * 0.08, horizon - 52, -10, horizon,
    width * 0.24, horizon, '#e0a05e');

  // Banded dunes rolling to the foreground.
  paintDuneBand(ctx, width, height * 0.7, 26, '#eda85c', rng);
  paintDuneBand(ctx, width, height * 0.8, 30, '#e59a4e', rng);
  paintDuneBand(ctx, width, height * 0.9, 34, '#db8a42', rng);
  for (let i = 0; i < 46; i += 1) {
    paintEllipse(ctx, rng.range(0, width), rng.range(height * 0.72, height - 4),
      rng.range(6, 15), 2.6, 'rgba(255,236,190,0.5)'); // wind ripples
  }

  // The oasis pool: turquoise ellipse with lily pads and a bright rim.
  const poolX = width * 0.5;
  const poolY = height * 0.93;
  paintEllipse(ctx, poolX, poolY, width * 0.34, height * 0.075, '#f7d08a');
  paintEllipse(ctx, poolX, poolY, width * 0.31, height * 0.064, '#2ec4b6');
  paintEllipse(ctx, poolX - width * 0.08, poolY - 4, width * 0.16, height * 0.03,
    'rgba(190,242,255,0.55)');
  for (let i = 0; i < 7; i += 1) {
    paintEllipse(ctx, poolX + rng.range(-width * 0.24, width * 0.24),
      poolY + rng.range(-8, 8), rng.range(7, 13), 4, '#2a9d8f'); // lily pads
  }

  // Distant birds riding the thermals.
  for (let i = 0; i < 6; i += 1) {
    const bx = rng.range(width * 0.35, width * 0.97);
    const by = rng.range(height * 0.08, height * 0.3);
    ctx.beginPath();
    ctx.arc(bx - 8, by, 8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(bx + 8, by, 8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = 'rgba(90,44,20,0.75)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
}
