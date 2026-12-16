// Orbital Station backdrop: deep-space indigo packed with stars, a
// ringed gas giant, a cratered moon, nebula washes and the station's
// lit deck strip along the bottom — the campaign's final world.

import { paintCircle, paintEllipse, paintRoundedRect } from './prop-painters.js';

export const SPACE_PROPS = [
  'rocket', 'rocket', 'planet', 'planet', 'telescope', 'star', 'star',
  'lantern', 'cat', 'flag', 'gift', 'balloon', 'book',
];

export const SPACE_PALETTE = [
  ['#e63950', '#ffd166'], ['#00bbf9', '#fee440'], ['#9b5de5', '#f15bb5'],
  ['#06d6a0', '#ffd166'], ['#ef476f', '#00bbf9'], ['#ffd166', '#e63950'],
  ['#f15bb5', '#fee440'], ['#118ab2', '#06d6a0'], ['#ff8c42', '#9b5de5'],
  ['#fee440', '#ef476f'],
];

function paintNebulaWash(ctx, x, y, radius, color) {
  const wash = ctx.createRadialGradient(x, y, 0, x, y, radius);
  wash.addColorStop(0, color);
  wash.addColorStop(1, 'rgba(10,8,40,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function paintRingedGiant(ctx, x, y, radius) {
  // Back half of the ring first, then the planet, then the front arc.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.32);
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 1.85, radius * 0.52, 0, Math.PI, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,209,102,0.85)';
  ctx.lineWidth = radius * 0.3;
  ctx.stroke();
  ctx.restore();
  paintCircle(ctx, x, y, radius, '#9b5de5');
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.clip();
  const bands = ['#b983e8', '#8a4fd0', '#c99df0', '#7b3fc4', '#a86fe0'];
  bands.forEach((band, i) => {
    ctx.fillStyle = band;
    ctx.fillRect(x - radius, y - radius + (i * radius * 2) / bands.length,
      radius * 2, radius * 0.34);
  });
  paintEllipse(ctx, x + radius * 0.3, y + radius * 0.28, radius * 0.3,
    radius * 0.18, '#ef476f'); // the great storm
  paintEllipse(ctx, x - radius * 0.42, y - radius * 0.4, radius * 0.34,
    radius * 0.22, 'rgba(255,246,232,0.35)'); // terminator shine
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.32);
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 1.85, radius * 0.52, 0, 0, Math.PI);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = radius * 0.3;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 2.05, radius * 0.6, 0, 0, Math.PI);
  ctx.strokeStyle = 'rgba(255,246,232,0.7)';
  ctx.lineWidth = radius * 0.1;
  ctx.stroke();
  ctx.restore();
}

export function paintSpaceBackground(ctx, width, height, rng) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#07051f');
  sky.addColorStop(0.5, '#140d3d');
  sky.addColorStop(0.85, '#241257');
  sky.addColorStop(1, '#31196e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  paintNebulaWash(ctx, width * 0.24, height * 0.3, 210, 'rgba(155,93,229,0.34)');
  paintNebulaWash(ctx, width * 0.82, height * 0.55, 190, 'rgba(0,187,249,0.26)');
  paintNebulaWash(ctx, width * 0.55, height * 0.12, 150, 'rgba(241,91,181,0.22)');

  // Three depths of stars, plus a few four-point sparkles.
  for (let i = 0; i < 240; i += 1) {
    paintCircle(ctx, rng.range(0, width), rng.range(0, height * 0.92),
      rng.range(0.6, 1.8), 'rgba(255,246,232,0.75)');
  }
  for (let i = 0; i < 60; i += 1) {
    paintCircle(ctx, rng.range(0, width), rng.range(0, height * 0.9),
      rng.range(1.6, 2.8), '#fff6e8');
  }
  for (let i = 0; i < 12; i += 1) {
    const sx = rng.range(16, width - 16);
    const sy = rng.range(14, height * 0.8);
    const arm = rng.range(7, 13);
    ctx.beginPath();
    ctx.moveTo(sx - arm, sy);
    ctx.lineTo(sx + arm, sy);
    ctx.moveTo(sx, sy - arm);
    ctx.lineTo(sx, sy + arm);
    ctx.strokeStyle = 'rgba(255,233,168,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  paintRingedGiant(ctx, width * 0.8, height * 0.26, 54);

  // Cratered moon, lower-left of the giant.
  paintCircle(ctx, width * 0.13, height * 0.18, 30, '#e8e4f5');
  for (const [dx, dy, r] of [[-10, -6, 7], [9, 4, 9], [-3, 13, 5], [14, -13, 5]]) {
    paintCircle(ctx, width * 0.13 + dx, height * 0.18 + dy, r, '#c9c2e0');
  }

  // A comet streaking the top corner.
  const cometX = width * 0.42;
  const cometY = height * 0.14;
  const tail = ctx.createLinearGradient(cometX, cometY, cometX - 150, cometY - 58);
  tail.addColorStop(0, 'rgba(190,242,255,0.95)');
  tail.addColorStop(1, 'rgba(190,242,255,0)');
  ctx.beginPath();
  ctx.moveTo(cometX, cometY);
  ctx.lineTo(cometX - 150, cometY - 58);
  ctx.lineTo(cometX - 138, cometY - 34);
  ctx.closePath();
  ctx.fillStyle = tail;
  ctx.fill();
  paintCircle(ctx, cometX, cometY, 7, '#eaf9ff');

  // The station deck: a lit strip with portholes and antenna masts.
  const deckY = height * 0.9;
  ctx.fillStyle = '#1b1440';
  ctx.fillRect(0, deckY, width, height - deckY);
  ctx.fillStyle = '#ffb340';
  ctx.fillRect(0, deckY, width, 4);
  for (let x = 18; x < width; x += 42) {
    paintRoundedRect(ctx, x, deckY + 14, 24, 13, 6, '#ffe9a8');
  }
  for (const mastX of [width * 0.18, width * 0.52, width * 0.86]) {
    ctx.beginPath();
    ctx.moveTo(mastX, deckY);
    ctx.lineTo(mastX, deckY - 44);
    ctx.strokeStyle = 'rgba(201,188,232,0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
    paintCircle(ctx, mastX, deckY - 48, 5, '#ff3355');
    paintCircle(ctx, mastX, deckY - 48, 10, 'rgba(255,51,85,0.3)');
  }
}
