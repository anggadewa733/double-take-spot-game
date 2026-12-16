// Night Festival backdrop: an indigo sky packed with stars and firework
// bursts, three swags of string lights, striped fairground ground.

import { paintCircle, paintEllipse, paintTriangle } from './prop-painters.js';

export const FESTIVAL_PROPS = [
  'lantern', 'lantern', 'balloon', 'wheel', 'star', 'flag', 'gift', 'cat',
  'lamp', 'cake', 'bird', 'flower', 'umbrella',
];

export const FESTIVAL_PALETTE = [
  ['#e63950', '#ffd166'], ['#ffb340', '#e63950'], ['#ef476f', '#ffd166'],
  ['#06d6a0', '#ffd166'], ['#118ab2', '#ef476f'], ['#9b5de5', '#f15bb5'],
  ['#ffd166', '#e63950'], ['#2a9d8f', '#ffb340'], ['#f15bb5', '#fee440'],
  ['#00bbf9', '#fee440'],
];

function paintFireworkBurst(ctx, x, y, radius, color, rng) {
  for (let i = 0; i < 18; i += 1) {
    const angle = (i / 18) * Math.PI * 2 + rng.range(-0.06, 0.06);
    const inner = radius * rng.range(0.35, 0.55);
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(angle) * inner, y + Math.sin(angle) * inner);
    ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
    paintCircle(ctx, x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, 3, color);
  }
  paintCircle(ctx, x, y, 5, '#fff6e8');
}

function paintStringLights(ctx, width, y, sag, rng) {
  ctx.beginPath();
  ctx.moveTo(-10, y);
  ctx.quadraticCurveTo(width / 2, y + sag * 2, width + 10, y);
  ctx.strokeStyle = 'rgba(20,14,44,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const bulbColors = ['#ffd166', '#ef476f', '#06d6a0', '#00bbf9', '#f15bb5', '#ffb340'];
  for (let i = 0; i < 16; i += 1) {
    const t = (i + 0.5) / 16;
    const x = -10 + t * (width + 20);
    const curveY = y + sag * 2 * 2 * t * (1 - t);
    const color = bulbColors[i % bulbColors.length];
    paintCircle(ctx, x, curveY + 9, 11, 'rgba(255,220,140,0.28)');
    paintCircle(ctx, x, curveY + 9, 5.5, color);
  }
  void rng;
}

export function paintFestivalBackground(ctx, width, height, rng) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#150f33');
  sky.addColorStop(0.55, '#2a1a5e');
  sky.addColorStop(0.82, '#46256e');
  sky.addColorStop(1, '#5e2a6e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 160; i += 1) {
    paintCircle(ctx, rng.range(0, width), rng.range(0, height * 0.72), rng.range(0.7, 2.2),
      'rgba(255,246,232,0.9)');
  }
  paintCircle(ctx, width * 0.9, height * 0.12, 24, '#fff6e8'); // moon
  paintCircle(ctx, width * 0.9 - 11, height * 0.1, 20, '#1d1445');
  paintFireworkBurst(ctx, width * 0.16, height * 0.18, 58, '#ef476f', rng);
  paintFireworkBurst(ctx, width * 0.62, height * 0.12, 44, '#ffd166', rng);
  paintFireworkBurst(ctx, width * 0.4, height * 0.3, 36, '#06d6a0', rng);
  paintFireworkBurst(ctx, width * 0.84, height * 0.34, 40, '#00bbf9', rng);

  // Distant tent skyline.
  let tentX = -16;
  while (tentX < width + 16) {
    const tentWidth = rng.range(74, 118);
    const tentHeight = rng.range(52, 84);
    const baseY = height * 0.8;
    paintTriangle(ctx, tentX + tentWidth / 2, baseY - tentHeight,
      tentX, baseY, tentX + tentWidth, baseY,
      rng.pick(['#3a2160', '#452a72', '#331c58']));
    paintTriangle(ctx, tentX + tentWidth / 2, baseY - tentHeight - 16,
      tentX + tentWidth / 2 - 4, baseY - tentHeight + 2,
      tentX + tentWidth / 2 + 14, baseY - tentHeight - 6, '#ffd166');
    tentX += tentWidth + rng.range(2, 14);
  }

  // Fairground ground: radiating stripes from the bottom centre.
  ctx.fillStyle = '#2c1a52';
  ctx.fillRect(0, height * 0.8, width, height * 0.2);
  for (let i = 0; i < 14; i += 1) {
    const x = (i / 13) * width;
    paintTriangle(ctx, width / 2, height * 0.8, x - 26, height, x + 26, height,
      i % 2 ? 'rgba(239,71,111,0.16)' : 'rgba(255,209,102,0.13)');
  }
  for (let i = 0; i < 40; i += 1) {
    paintEllipse(ctx, rng.range(0, width), rng.range(height * 0.82, height - 6),
      rng.range(5, 11), 3, 'rgba(255,246,232,0.35)'); // confetti
  }

  // Searchlight beams sweeping up from behind the tents.
  for (const bx of [width * 0.2, width * 0.8]) {
    paintTriangle(ctx, bx, height * 0.8, bx - 90, 0, bx + 30, 0, 'rgba(190,220,255,0.08)');
  }
  paintStringLights(ctx, width, 4, 34, rng);
  paintStringLights(ctx, width, 52, 26, rng);
  paintStringLights(ctx, width, height * 0.42, 20, rng);
}
