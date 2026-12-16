// Scene renderer: paints one panel — backdrop, props, then the game
// furniture on top: green rings with checks on found differences in both
// pictures, a pulsing amber hint ring, a red miss cross, the keyboard
// crosshair. The backdrop re-seeds identically for both panels.

import { makeSeededRandom } from './seeded-random.js';
import { PANEL_HEIGHT, PANEL_WIDTH } from './difference-generator.js';
import { paintProp } from './prop-painters.js';

export function paintFoundMarker(ctx, difference) {
  const { x, y, radius } = difference;
  // White halo first so the ring pops on pale café walls and snow alike.
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#0f5132';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#2ee66b';
  ctx.lineWidth = 4;
  ctx.stroke();
  // Check badge riding the top-right of the ring.
  const badgeX = x + radius * 0.78;
  const badgeY = y - radius * 0.78;
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#2ee66b';
  ctx.fill();
  ctx.strokeStyle = '#0f5132';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(badgeX - 6, badgeY);
  ctx.lineTo(badgeX - 1.5, badgeY + 5);
  ctx.lineTo(badgeX + 6.5, badgeY - 5);
  ctx.strokeStyle = '#06351c';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function paintHintRing(ctx, difference, pulsePhase) {
  const { x, y, radius } = difference;
  const pulse = 1 + Math.sin(pulsePhase * Math.PI * 2) * 0.09;
  ctx.save();
  ctx.setLineDash([11, 8]);
  ctx.lineDashOffset = -pulsePhase * 38;
  ctx.beginPath();
  ctx.arc(x, y, radius * pulse + 7, 0, Math.PI * 2);
  ctx.strokeStyle = '#7a4a00';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, radius * pulse + 7, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffb340';
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.restore();
  // HINT tag so the mechanic reads even in a shrunken screenshot.
  const label = '💡 HINT';
  ctx.font = 'bold 15px system-ui, sans-serif';
  const labelWidth = ctx.measureText(label).width + 18;
  const labelX = Math.min(PANEL_WIDTH - labelWidth - 4, Math.max(4, x - labelWidth / 2));
  const labelY = Math.max(4, y - radius - 34);
  ctx.beginPath();
  ctx.roundRect(labelX, labelY, labelWidth, 25, 12);
  ctx.fillStyle = '#ffb340';
  ctx.fill();
  ctx.strokeStyle = '#7a4a00';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#3a2400';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, labelX + labelWidth / 2, labelY + 13.5);
}

export function paintMissCross(ctx, miss) {
  const fade = Math.max(0, 1 - miss.ageMs / 650);
  if (fade <= 0) return;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.strokeStyle = '#ff3355';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const arm = 15;
  ctx.beginPath();
  ctx.moveTo(miss.x - arm, miss.y - arm);
  ctx.lineTo(miss.x + arm, miss.y + arm);
  ctx.moveTo(miss.x + arm, miss.y - arm);
  ctx.lineTo(miss.x - arm, miss.y + arm);
  ctx.stroke();
  ctx.restore();
}

export function paintCrosshair(ctx, crosshair) {
  if (!crosshair.active) return;
  const { x, y } = crosshair;
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y, 21, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffb340';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, 21, 0, Math.PI * 2);
  ctx.moveTo(x - 30, y);
  ctx.lineTo(x - 13, y);
  ctx.moveTo(x + 13, y);
  ctx.lineTo(x + 30, y);
  ctx.moveTo(x, y - 30);
  ctx.lineTo(x, y - 13);
  ctx.moveTo(x, y + 13);
  ctx.lineTo(x, y + 30);
  ctx.stroke();
  ctx.restore();
}

export function paintScenePanel(ctx, scene, options) {
  const {
    side = 'original',
    foundIds = new Set(),
    hintDifference = null,
    hintPulsePhase = 0,
    miss = null,
    crosshair = { x: 0, y: 0, active: false },
  } = options;
  scene.kit.paintBackground(ctx, PANEL_WIDTH, PANEL_HEIGHT, makeSeededRandom(scene.backgroundSeed));
  const elements = side === 'twin' ? scene.twinElements : scene.elements;
  for (const element of elements) {
    if (element) paintProp(ctx, element);
  }
  // A soft inner frame keeps the two pictures reading as a matched pair.
  ctx.strokeStyle = 'rgba(24,16,44,0.55)';
  ctx.lineWidth = 5;
  ctx.strokeRect(2.5, 2.5, PANEL_WIDTH - 5, PANEL_HEIGHT - 5);
  for (const difference of scene.differences) {
    if (foundIds.has(difference.id)) paintFoundMarker(ctx, difference);
  }
  if (hintDifference) paintHintRing(ctx, hintDifference, hintPulsePhase);
  if (miss) paintMissCross(ctx, miss);
  paintCrosshair(ctx, crosshair);
}
