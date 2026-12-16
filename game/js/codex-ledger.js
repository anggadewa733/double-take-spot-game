// Codex ledger: the depth receipt. One overlay that accounts for the
// whole campaign — 8 worlds, 72 scenes, 828 differences, the eight
// mutation kinds counted by actually building every scene from its
// seed, the four modes, and the player's own cleared/stars ledger.

import {
  LEVELS,
  TOTAL_DIFFERENCES,
  TOTAL_LEVELS,
  TOTAL_WORLDS,
  WORLDS,
  differencesInWorld,
  levelsInWorld,
} from './level-catalogue.js';
import { MUTATION_KINDS, MUTATION_LABELS, mutationCensus } from './difference-generator.js';
import { MODES } from './mode-rules.js';

let censusCache = null;

function census() {
  if (!censusCache) censusCache = mutationCensus(LEVELS);
  return censusCache;
}

export function codexTotals(completedStars) {
  const cleared = completedStars.size;
  const stars = [...completedStars.values()].reduce((sum, value) => sum + value, 0);
  return {
    worlds: TOTAL_WORLDS,
    scenes: TOTAL_LEVELS,
    differences: TOTAL_DIFFERENCES,
    cleared,
    stars,
    maxStars: TOTAL_LEVELS * 3,
  };
}

function worldRow(world, completedStars) {
  const levels = levelsInWorld(world.id);
  const cleared = levels.filter((level) => completedStars.has(level.index)).length;
  const first = levels[0];
  const last = levels[levels.length - 1];
  return `
    <tr>
      <td class="codex-world">${world.icon} ${world.name}</td>
      <td>Levels ${first.number}–${last.number}</td>
      <td>${levels.length} scenes</td>
      <td class="codex-num">${differencesInWorld(world.id)} differences</td>
      <td>${first.differences}→${last.differences} per scene</td>
      <td class="codex-num">${cleared}/${levels.length} cleared</td>
    </tr>`;
}

function mutationRows() {
  const counts = census();
  return MUTATION_KINDS.map((kind) => `
    <span class="codex-chip">${kind} <b>×${counts[kind]}</b>
      <small>the prop ${MUTATION_LABELS[kind]}</small></span>`).join('');
}

function modeRows() {
  return MODES.map((mode) => `
    <span class="codex-chip">${mode.icon} ${mode.name}
      <small>${mode.blurb}</small></span>`).join('');
}

export function renderCodex(container, completedStars, score) {
  const totals = codexTotals(completedStars);
  container.innerHTML = `
    <div class="codex-card" role="dialog" aria-label="Codex ledger">
      <div class="codex-head">
        <h2>📖 CODEX LEDGER</h2>
        <span class="codex-grand">${totals.differences} differences ·
          ${totals.scenes} scenes · ${totals.worlds} worlds · 4 modes</span>
        <button id="codex-close-button" type="button">✖ Close (C)</button>
      </div>
      <table class="codex-table">
        <thead><tr><th>World</th><th>Levels</th><th>Scenes</th>
          <th>Hidden</th><th>Ramp</th><th>Your ledger</th></tr></thead>
        <tbody>${WORLDS.map((world) => worldRow(world, completedStars)).join('')}</tbody>
      </table>
      <div class="codex-section">Eight ways the twin cheats — counted across all
        ${totals.scenes} seeded scenes</div>
      <div class="codex-chips">${mutationRows()}</div>
      <div class="codex-section">Four ways to hunt</div>
      <div class="codex-chips">${modeRows()}</div>
      <div class="codex-foot">
        Your ledger: <b>${totals.cleared}/${totals.scenes} scenes cleared</b> ·
        <b>⭐ ${totals.stars}/${totals.maxStars}</b> ·
        score <b>${score.toLocaleString('en-US')}</b> ·
        every scene drawn by code, no images, no network
      </div>
    </div>`;
}
