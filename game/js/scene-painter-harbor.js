// Harbor Dusk backdrop: a violet-orange sunset over banded sea, a dark
// headland, bobbing buoy dots and pier planks in the foreground.

import { paintCircle, paintEllipse, paintRoundedRect, paintTriangle } from './prop-painters.js';

export const HARBOR_PROPS = [
  'boat', 'boat', 'lighthouse', 'fish', 'bird', 'lamp', 'house', 'flag',
  'umbrella', 'cat', 'star', 'gift', 'balloon',
];

export const HARBOR_PALETTE = [
  ['#e63950', '#ffd166'], ['#457b9d', '#ffb340'], ['#2a9d8f', '#ffe9a8'],
  ['#f4a261', '#264653'], ['#ef476f', '#ffd166'], ['#118ab2', '#ffd166'],
  ['#e76f51', '#2a9d8f'], ['#ffd166', '#e63950'], ['#06d6a0', '#118ab2'],
  ['#9b5de5', '#f15bb5'],
];

export function paintHarborBackground(ctx, width, height, rng) {
  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.62);
  sky.addColorStop(0, '#3b2a6b');
  sky.addColorStop(0.45, '#8e4585');
  sky.addColorStop(0.78, '#e76f51');
  sky.addColorStop(1, '#ffb26b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height * 0.62);

  for (let i = 0; i < 70; i += 1) {
    paintCircle(ctx, rng.range(0, width), rng.range(4, height * 0.34), rng.range(0.8, 2.1),
      'rgba(255,246,232,0.85)'); // early stars
  }
  paintCircle(ctx, width * 0.5, height * 0.58, 52, '#ffd98a'); // setting sun
  paintCircle(ctx, width * 0.5, height * 0.58, 74, 'rgba(255,180,107,0.35)');
  for (let i = 0; i < 6; i += 1) {
    const cy = rng.range(20, height * 0.36);
    paintEllipse(ctx, rng.range(0, width), cy, rng.range(48, 86), rng.range(8, 14),
      'rgba(70,40,100,0.55)'); // dusk cloud bands
  }

  // Headlands closing both horizons.
  paintTriangle(ctx, -20, height * 0.62, width * 0.3, height * 0.62, width * 0.08, height * 0.4, '#2c2150');
  paintTriangle(ctx, width + 20, height * 0.62, width * 0.72, height * 0.62, width * 0.94, height * 0.42, '#33265c');

  // Banded sea with wave dashes and a sun glitter path.
  const sea = ctx.createLinearGradient(0, height * 0.62, 0, height);
  sea.addColorStop(0, '#7a4a7e');
  sea.addColorStop(0.4, '#3d4a8a');
  sea.addColorStop(1, '#1d2a5e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, height * 0.62, width, height * 0.38);
  for (let row = 0; row < 9; row += 1) {
    const y = height * 0.65 + row * height * 0.04;
    for (let col = 0; col < 16; col += 1) {
      const x = col * (width / 15) + rng.range(-8, 8);
      const glitter = Math.abs(x - width * 0.5) < 70;
      ctx.beginPath();
      ctx.moveTo(x - 13, y);
      ctx.quadraticCurveTo(x, y - 5, x + 13, y);
      ctx.strokeStyle = glitter ? 'rgba(255,217,138,0.9)' : 'rgba(170,200,255,0.5)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  }
  for (let i = 0; i < 9; i += 1) {
    paintCircle(ctx, rng.range(16, width - 16), rng.range(height * 0.68, height * 0.94),
      rng.range(4, 7), i % 2 ? '#e63950' : '#ffd166'); // buoys
  }

  // Gulls wheeling over the water, drawn as paired arcs.
  for (let i = 0; i < 11; i += 1) {
    const gx = rng.range(24, width - 24);
    const gy = rng.range(height * 0.12, height * 0.44);
    const wing = rng.range(9, 15);
    ctx.beginPath();
    ctx.arc(gx - wing / 2, gy, wing / 2, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(gx + wing / 2, gy, wing / 2, Math.PI * 1.05, Math.PI * 1.85);
    ctx.strokeStyle = 'rgba(255,246,232,0.85)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  // Pier planks along the very bottom.
  ctx.fillStyle = '#4a3226';
  ctx.fillRect(0, height * 0.94, width, height * 0.06);
  for (let x = 0; x < width; x += 46) {
    paintRoundedRect(ctx, x + 3, height * 0.945, 40, height * 0.05, 3, '#5d4030');
  }
}
