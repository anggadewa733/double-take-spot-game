// Snowy Village backdrop: a pale arctic sky with aurora ribbons, a
// mountain ridge, drifting snowfields and falling snow throughout.

import { paintCircle, paintEllipse, paintTriangle } from './prop-painters.js';

export const SNOW_PROPS = [
  'snowman', 'pine', 'pine', 'house', 'lamp', 'gift', 'star', 'cat',
  'lantern', 'cake', 'bird', 'flag',
];

export const SNOW_PALETTE = [
  ['#e63950', '#ffd166'], ['#2a9d8f', '#ffe9a8'], ['#457b9d', '#ffb340'],
  ['#ef476f', '#ffd166'], ['#9b5de5', '#f15bb5'], ['#f4a261', '#264653'],
  ['#118ab2', '#ffd166'], ['#e76f51', '#ffe9a8'], ['#06d6a0', '#ef476f'],
  ['#ffd166', '#e63950'],
];

function paintAuroraRibbon(ctx, width, y, thickness, color, phase) {
  ctx.beginPath();
  ctx.moveTo(-10, y);
  for (let x = 0; x <= width; x += 40) {
    ctx.lineTo(x, y + Math.sin(x / 130 + phase) * 22);
  }
  for (let x = width; x >= 0; x -= 40) {
    ctx.lineTo(x, y + thickness + Math.sin(x / 130 + phase) * 22);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function paintSnowBackground(ctx, width, height, rng) {
  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.7);
  sky.addColorStop(0, '#1d2a5e');
  sky.addColorStop(0.5, '#3d5a8a');
  sky.addColorStop(1, '#8fb8d8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height * 0.7);

  paintAuroraRibbon(ctx, width, 26, 30, 'rgba(80,255,180,0.32)', 0.4);
  paintAuroraRibbon(ctx, width, 62, 22, 'rgba(120,220,255,0.26)', 2.1);
  paintAuroraRibbon(ctx, width, 96, 16, 'rgba(200,140,255,0.2)', 4.0);
  for (let i = 0; i < 120; i += 1) {
    paintCircle(ctx, rng.range(0, width), rng.range(0, height * 0.55), rng.range(0.7, 2),
      'rgba(255,255,255,0.9)');
  }
  paintCircle(ctx, width * 0.12, height * 0.14, 22, '#fff6e8');

  // Mountain ridge with snow caps.
  let peakX = -30;
  while (peakX < width + 30) {
    const peakWidth = rng.range(130, 210);
    const peakHeight = rng.range(110, 190);
    const baseY = height * 0.72;
    paintTriangle(ctx, peakX + peakWidth / 2, baseY - peakHeight,
      peakX, baseY, peakX + peakWidth, baseY, '#5a7aa8');
    paintTriangle(ctx, peakX + peakWidth / 2, baseY - peakHeight,
      peakX + peakWidth / 2 - 26, baseY - peakHeight + 44,
      peakX + peakWidth / 2 + 26, baseY - peakHeight + 44, '#ffffff');
    peakX += peakWidth * rng.range(0.62, 0.85);
  }

  // Rolling snowfields filling the foreground.
  const snow = ctx.createLinearGradient(0, height * 0.66, 0, height);
  snow.addColorStop(0, '#eaf4fc');
  snow.addColorStop(1, '#c9e2f4');
  ctx.fillStyle = snow;
  ctx.fillRect(0, height * 0.66, width, height * 0.34);
  for (let i = 0; i < 16; i += 1) {
    paintEllipse(ctx, rng.range(0, width), rng.range(height * 0.7, height - 8),
      rng.range(48, 110), rng.range(12, 24), i % 2 ? '#ffffff' : '#dceefb');
  }
  for (let i = 0; i < 46; i += 1) {
    paintEllipse(ctx, rng.range(0, width), rng.range(height * 0.72, height - 6),
      rng.range(8, 16), 3.5, 'rgba(140,180,220,0.45)'); // footprints and shadows
  }

  // A frozen pond glinting in the lower foreground.
  paintEllipse(ctx, width * 0.5, height * 0.93, width * 0.3, 24, 'rgba(160,210,245,0.65)');
  paintEllipse(ctx, width * 0.44, height * 0.92, width * 0.16, 10, 'rgba(255,255,255,0.55)');
  // Falling snow over everything.
  for (let i = 0; i < 170; i += 1) {
    paintCircle(ctx, rng.range(0, width), rng.range(0, height), rng.range(1, 3.2),
      'rgba(255,255,255,0.92)');
  }
}
