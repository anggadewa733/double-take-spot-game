// Mushroom Forest backdrop: deep teal gloom, a scalloped canopy overhead,
// layered tree silhouettes, firefly dust and a fern-covered floor.

import { paintCircle, paintEllipse, paintTriangle } from './prop-painters.js';

export const FOREST_PROPS = [
  'mushroom', 'mushroom', 'pine', 'tree', 'bird', 'flower', 'lantern',
  'cat', 'star', 'house', 'book', 'gift',
];

export const FOREST_PALETTE = [
  ['#e63950', '#ffe9a8'], ['#2a9d8f', '#ffd166'], ['#f4a261', '#264653'],
  ['#9b5de5', '#ffd166'], ['#06d6a0', '#e63950'], ['#ef8fb5', '#ffe9a8'],
  ['#ffd166', '#e63950'], ['#457b9d', '#a8dadc'], ['#e76f51', '#ffe9a8'],
  ['#7fb069', '#ffd166'],
];

export function paintForestBackground(ctx, width, height, rng) {
  const gloom = ctx.createLinearGradient(0, 0, 0, height);
  gloom.addColorStop(0, '#0d2b33');
  gloom.addColorStop(0.5, '#14424a');
  gloom.addColorStop(0.8, '#1a5a52');
  gloom.addColorStop(1, '#123f36');
  ctx.fillStyle = gloom;
  ctx.fillRect(0, 0, width, height);

  // Moonbeams slanting through the canopy.
  for (let i = 0; i < 5; i += 1) {
    const x = width * (0.08 + i * 0.22);
    paintTriangle(ctx, x, 0, x + 34, 0, x + 130, height * 0.85, 'rgba(220,245,220,0.07)');
  }
  paintCircle(ctx, width * 0.82, height * 0.13, 26, '#f4f1d6');
  paintCircle(ctx, width * 0.82, height * 0.13, 40, 'rgba(244,241,214,0.22)');

  // Scalloped canopy: overlapping leaf blobs crowding the top edge.
  for (let x = -30; x < width + 30; x += 44) {
    paintCircle(ctx, x + rng.range(-8, 8), rng.range(-16, 20), rng.range(34, 52),
      rng.pick(['#0f3d33', '#14532d', '#1a5a44', '#0d3328']));
  }
  for (let x = -20; x < width + 20; x += 58) {
    paintCircle(ctx, x + rng.range(-10, 10), rng.range(22, 52), rng.range(24, 38),
      rng.pick(['#1a5a44', '#22755a', '#175c48']));
  }

  // Layered pine silhouettes in the middle distance.
  for (const layer of [
    { base: height * 0.72, tall: 150, color: '#0f3a3f' },
    { base: height * 0.8, tall: 112, color: '#123f36' },
  ]) {
    let x = -24;
    while (x < width + 24) {
      const treeWidth = rng.range(44, 74);
      const treeHeight = rng.range(layer.tall * 0.7, layer.tall);
      paintTriangle(ctx, x + treeWidth / 2, layer.base - treeHeight,
        x, layer.base, x + treeWidth, layer.base, layer.color);
      x += treeWidth * rng.range(0.55, 0.8);
    }
  }

  // Fern floor with glowing spores.
  ctx.fillStyle = '#17453a';
  ctx.fillRect(0, height * 0.8, width, height * 0.2);
  for (let i = 0; i < 130; i += 1) {
    const x = rng.range(0, width);
    const y = rng.range(height * 0.8, height - 4);
    paintEllipse(ctx, x, y, rng.range(9, 20), rng.range(3, 6),
      rng.pick(['#22755a', '#2a9d8f', '#1a5a44', '#7fb069']));
  }
  // Hanging vines with leaf pairs down both edges.
  for (const vx of [14, width - 14, width * 0.3, width * 0.72]) {
    ctx.beginPath();
    ctx.moveTo(vx, 0);
    ctx.quadraticCurveTo(vx + 12, height * 0.2, vx - 4, height * 0.38);
    ctx.strokeStyle = 'rgba(34,117,90,0.8)';
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let i = 0; i < 6; i += 1) {
      paintEllipse(ctx, vx + (i % 2 ? 11 : -11), 26 + i * height * 0.055, 11, 5, '#22755a');
    }
  }
  for (let i = 0; i < 110; i += 1) {
    const x = rng.range(4, width - 4);
    const y = rng.range(height * 0.16, height * 0.96);
    paintCircle(ctx, x, y, rng.range(2.4, 4.6), 'rgba(255,240,160,0.28)'); // firefly halo
    paintCircle(ctx, x, y, rng.range(0.9, 1.8), '#fff3a0');
  }
}
