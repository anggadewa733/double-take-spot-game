// Cat Café backdrop: a cosy interior — striped wallpaper with paw dots,
// arched sunlit windows, shelves of jars and books, checkered floor.

import { paintCircle, paintEllipse, paintRoundedRect } from './prop-painters.js';

export const CAFE_PROPS = [
  'cat', 'cat', 'cat', 'cup', 'cake', 'lamp', 'flower', 'book',
  'gift', 'star', 'bird', 'umbrella', 'balloon',
];

export const CAFE_PALETTE = [
  ['#f29f05', '#7a3b2e'], ['#e63950', '#ffd166'], ['#2a9d8f', '#ffe9a8'],
  ['#ef8fb5', '#7a3b2e'], ['#457b9d', '#ffb340'], ['#9b5de5', '#ffd166'],
  ['#f4a261', '#2a9d8f'], ['#06d6a0', '#ef476f'], ['#e76f51', '#ffe9a8'],
  ['#8a5a33', '#ffd166'],
];

export function paintCafeBackground(ctx, width, height, rng) {
  const wall = ctx.createLinearGradient(0, 0, 0, height * 0.78);
  wall.addColorStop(0, '#f7e3c3');
  wall.addColorStop(1, '#eecfa8');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, width, height * 0.78);

  for (let x = 0; x < width; x += 56) {
    ctx.fillStyle = 'rgba(214,164,110,0.35)'; // wallpaper stripes
    ctx.fillRect(x, 0, 26, height * 0.78);
  }
  for (let i = 0; i < 90; i += 1) {
    const x = rng.range(8, width - 8);
    const y = rng.range(8, height * 0.74);
    paintEllipse(ctx, x, y, 4.5, 3.6, 'rgba(176,116,72,0.4)'); // paw-print dots
    paintCircle(ctx, x - 5, y - 5, 1.8, 'rgba(176,116,72,0.4)');
    paintCircle(ctx, x + 5, y - 5, 1.8, 'rgba(176,116,72,0.4)');
  }

  // Three arched windows pouring in afternoon light.
  for (let i = 0; i < 3; i += 1) {
    const wx = width * (0.14 + i * 0.36);
    const wy = height * 0.1;
    ctx.beginPath();
    ctx.moveTo(wx - 52, wy + 150);
    ctx.lineTo(wx - 52, wy + 46);
    ctx.arc(wx, wy + 46, 52, Math.PI, 0);
    ctx.lineTo(wx + 52, wy + 150);
    ctx.closePath();
    ctx.fillStyle = '#bfe6f5';
    ctx.fill();
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 7;
    ctx.stroke();
    paintCircle(ctx, wx + 24, wy + 34, 15, '#fff3c4');
    ctx.beginPath();
    ctx.moveTo(wx, wy - 6);
    ctx.lineTo(wx, wy + 150);
    ctx.moveTo(wx - 52, wy + 84);
    ctx.lineTo(wx + 52, wy + 84);
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Shelves of jars, books and teapots along the wall.
  for (const shelfY of [height * 0.52, height * 0.66]) {
    paintRoundedRect(ctx, 10, shelfY, width - 20, 9, 4, '#8a5a33');
    let x = 22;
    while (x < width - 40) {
      const itemWidth = rng.range(15, 30);
      const itemHeight = rng.range(26, 44);
      paintRoundedRect(ctx, x, shelfY - itemHeight, itemWidth, itemHeight, 4,
        rng.pick(['#e63950', '#2a9d8f', '#ffb340', '#457b9d', '#ef8fb5', '#9b5de5', '#f4a261']));
      x += itemWidth + rng.range(4, 12);
    }
  }

  // Checkered café floor.
  const floorY = height * 0.78;
  const tile = width / 12;
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 12; col += 1) {
      ctx.fillStyle = (row + col) % 2 ? '#b0764a' : '#f3dfc2';
      ctx.fillRect(col * tile, floorY + row * ((height - floorY) / 3), tile, (height - floorY) / 3 + 1);
    }
  }
  // Framed cat portraits between the windows.
  for (const fx of [width * 0.32, width * 0.68]) {
    paintRoundedRect(ctx, fx - 24, height * 0.16, 48, 58, 5, '#8a5a33');
    paintRoundedRect(ctx, fx - 18, height * 0.16 + 6, 36, 46, 4, '#f7e3c3');
    paintCircle(ctx, fx, height * 0.16 + 30, 13, '#f29f05');
    paintCircle(ctx, fx - 5, height * 0.16 + 27, 2.2, '#241a3d');
    paintCircle(ctx, fx + 5, height * 0.16 + 27, 2.2, '#241a3d');
  }
  // String of warm bulbs across the ceiling.
  ctx.beginPath();
  ctx.moveTo(-8, 8);
  ctx.quadraticCurveTo(width / 2, 64, width + 8, 8);
  ctx.strokeStyle = 'rgba(90,58,40,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < 13; i += 1) {
    const t = (i + 0.5) / 13;
    const x = -8 + t * (width + 16);
    const y = 8 + 56 * 2 * t * (1 - t);
    paintCircle(ctx, x, y + 8, 10, 'rgba(255,205,110,0.4)');
    paintCircle(ctx, x, y + 8, 5, '#ffd166');
  }
}
