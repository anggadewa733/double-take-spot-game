// Sunny Market backdrop: a warm morning sky, terracotta rooftops, three
// swags of bunting and a cobbled square, painted edge to edge so no
// corner of either panel is ever empty.

import { paintCircle, paintEllipse, paintRoundedRect, paintTriangle } from './prop-painters.js';

export const MARKET_PROPS = [
  'stall', 'stall', 'cat', 'umbrella', 'flower', 'lamp', 'gift', 'bird',
  'flag', 'cake', 'tree', 'house', 'balloon', 'book',
];

export const MARKET_PALETTE = [
  ['#e63950', '#ffb340'], ['#ff8c42', '#e63950'], ['#2a9d8f', '#ffd166'],
  ['#f4a261', '#2a9d8f'], ['#e76f51', '#ffe9a8'], ['#457b9d', '#ffb340'],
  ['#ef476f', '#ffd166'], ['#06d6a0', '#ef476f'], ['#ffcf56', '#e63950'],
  ['#8ecae6', '#fb8500'],
];

function paintBuntingSwag(ctx, width, y, sag, rng, colors) {
  ctx.beginPath();
  ctx.moveTo(-10, y);
  ctx.quadraticCurveTo(width / 2, y + sag * 2, width + 10, y);
  ctx.strokeStyle = 'rgba(90,50,30,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const flags = 14;
  for (let i = 0; i < flags; i += 1) {
    const t = (i + 0.5) / flags;
    const x = -10 + t * (width + 20);
    const curveY = y + sag * 2 * 2 * t * (1 - t);
    paintTriangle(ctx, x - 11, curveY, x + 11, curveY, x, curveY + 24, colors[i % colors.length]);
  }
  void rng;
}

export function paintMarketBackground(ctx, width, height, rng) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#ffe3a3');
  sky.addColorStop(0.45, '#ffd08a');
  sky.addColorStop(0.72, '#f7b267');
  sky.addColorStop(1, '#e8906a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  paintCircle(ctx, width * 0.86, height * 0.14, 34, '#fff3c4'); // morning sun
  paintCircle(ctx, width * 0.86, height * 0.14, 46, 'rgba(255,243,196,0.35)');
  for (let i = 0; i < 7; i += 1) {
    const cx = rng.range(0, width);
    const cy = rng.range(14, height * 0.3);
    paintEllipse(ctx, cx, cy, rng.range(34, 58), rng.range(11, 17), 'rgba(255,250,238,0.85)');
    paintEllipse(ctx, cx + 26, cy + 5, rng.range(24, 40), 11, 'rgba(255,250,238,0.8)');
  }

  // Terracotta rooftop skyline across the middle distance.
  let roofX = -20;
  while (roofX < width + 20) {
    const houseWidth = rng.range(52, 92);
    const houseHeight = rng.range(70, 128);
    const baseY = height * 0.66;
    paintRoundedRect(ctx, roofX, baseY - houseHeight, houseWidth, houseHeight, 4,
      rng.pick(['#f6d7b0', '#f2c894', '#eec39a', '#f9e2c0']));
    paintTriangle(ctx, roofX + houseWidth / 2, baseY - houseHeight - 30,
      roofX - 6, baseY - houseHeight + 4, roofX + houseWidth + 6, baseY - houseHeight + 4,
      rng.pick(['#c65d3b', '#b84e30', '#d1704a']));
    for (let w = 0; w < 3; w += 1) {
      paintRoundedRect(ctx, roofX + 9 + w * (houseWidth / 3),
        baseY - houseHeight + 22 + (w % 2) * 26, 13, 18, 3, '#7a4a2b');
    }
    roofX += houseWidth + rng.range(2, 10);
  }

  // Cobbled square: staggered stone rows filling the foreground.
  ctx.fillStyle = '#d98e63';
  ctx.fillRect(0, height * 0.66, width, height * 0.34);
  for (let row = 0; row < 6; row += 1) {
    const y = height * 0.68 + row * height * 0.055;
    for (let col = 0; col < 13; col += 1) {
      const x = col * (width / 12) + (row % 2) * 24 - 12;
      paintEllipse(ctx, x, y, 27, 11, row % 2 ? '#e2a173' : '#cf8259');
    }
  }

  // Scattered petals and dropped price tags on the cobbles.
  for (let i = 0; i < 46; i += 1) {
    paintEllipse(ctx, rng.range(6, width - 6), rng.range(height * 0.68, height - 6),
      rng.range(4, 9), 2.6, rng.pick(['#ef8fb5', '#ffd166', '#fff6e8', '#e63950']));
  }
  const buntingColors = ['#e63950', '#ffb340', '#2a9d8f', '#ef476f', '#ffd166', '#457b9d'];
  paintBuntingSwag(ctx, width, 6, 30, rng, buntingColors);
  paintBuntingSwag(ctx, width, 44, 24, rng, buntingColors.slice().reverse());
  paintBuntingSwag(ctx, width, height * 0.34, 20, rng, buntingColors);
}
