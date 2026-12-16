// Double Take — main loop. Seventy-two code-drawn scenes across eight
// worlds, 828 hidden differences in all, hunted four ways: Campaign,
// Zen, Daily and Blitz, with a codex ledger accounting for every one.
// This file owns game state and input; painting lives in the scene
// painters, scoring in hint-and-streak, mode rules in mode-rules, the
// frame furniture in hud-renderer. Deep links (?level=33&found=6&hint=1)
// open mid-campaign, which is also how the screenshots were staged.

import {
  LEVELS,
  TOTAL_DIFFERENCES,
  TOTAL_LEVELS,
  TOTAL_WORLDS,
  formatClock,
  levelByNumber,
} from './level-catalogue.js';
import { PANEL_HEIGHT, PANEL_WIDTH, buildScene } from './difference-generator.js';
import { paintScenePanel } from './scene-renderer.js';
import { collectHudElements, renderHud, renderLevelMap, showToast } from './hud-renderer.js';
import {
  chooseHintTarget,
  createStreakTracker,
  pointsForFind,
  starsForFinish,
  timeBonusForFinish,
} from './hint-and-streak.js';
import {
  BLITZ_CLEAR_BONUS_SECONDS,
  BLITZ_FIND_BONUS_SECONDS,
  BLITZ_START_SECONDS,
  dailyLabel,
  dailyLevelNumber,
  isValidMode,
  modeById,
  rulesForMode,
} from './mode-rules.js';
import { renderCodex } from './codex-ledger.js';
import { createSoundBlips } from './sound-blips.js';
import { attachKeyboardControls } from './keyboard-controls.js';

const els = collectHudElements();
const canvasOriginal = document.getElementById('canvas-original');
const canvasTwin = document.getElementById('canvas-twin');
const winOverlay = document.getElementById('win-overlay');
const codexOverlay = document.getElementById('codex-overlay');
const statusLine = document.getElementById('status');
const sound = createSoundBlips();
const streakTracker = createStreakTracker();

const state = {
  level: LEVELS[0],
  modeId: 'campaign',
  scene: null,
  foundIds: new Set(),
  score: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  misses: 0,
  elapsedBase: 0,
  startedAt: performance.now(),
  frozen: false,
  finished: false,
  hintDifference: null,
  hintUntil: 0,
  demoHint: false,
  miss: null,
  blitzDeadlineAt: 0,
  blitzFrozenLeft: null,
  blitzScenesCleared: 0,
  codexOpen: false,
  crosshair: { panel: 'original', x: PANEL_WIDTH / 2, y: PANEL_HEIGHT / 2, active: false },
  completedStars: new Map(),
};

function rules() {
  return rulesForMode(state.modeId);
}

function elapsedSeconds() {
  if (state.frozen || state.finished) return state.elapsedBase;
  return state.elapsedBase + (performance.now() - state.startedAt) / 1000;
}

function blitzSecondsLeft() {
  if (state.blitzFrozenLeft !== null) return state.blitzFrozenLeft;
  return Math.max(0, (state.blitzDeadlineAt - performance.now()) / 1000);
}

function drawPanels(nowMs = performance.now()) {
  const hintActive = state.hintDifference && (state.demoHint || nowMs < state.hintUntil);
  const miss = state.miss
    ? { ...state.miss, ageMs: state.frozen ? 120 : nowMs - state.miss.atMs }
    : null;
  for (const [canvas, side] of [[canvasOriginal, 'original'], [canvasTwin, 'twin']]) {
    paintScenePanel(canvas.getContext('2d'), state.scene, {
      side,
      foundIds: state.foundIds,
      hintDifference: hintActive ? state.hintDifference : null,
      hintPulsePhase: state.frozen ? 0.18 : (nowMs % 1100) / 1100,
      miss: miss && miss.side === side ? miss : null,
      crosshair: state.crosshair.panel === side ? state.crosshair : { x: 0, y: 0, active: false },
    });
  }
}

function refreshHud() {
  renderHud(els, {
    level: state.level,
    modeId: state.modeId,
    dailyTag: state.modeId === 'daily' ? `📅 ${dailyLabel()}` : null,
    foundCount: state.foundIds.size,
    elapsedSeconds: elapsedSeconds(),
    blitzSecondsLeft: blitzSecondsLeft(),
    score: state.score,
    streak: streakTracker.streak,
    hintsLeft: state.hintsLeft,
    muted: sound.muted,
  });
}

function announce(message) {
  statusLine.textContent = message;
}

function loadLevel(number, options = {}) {
  state.level = levelByNumber(number);
  state.scene = buildScene(state.level);
  state.foundIds = new Set();
  const allowance = rules().hintAllowance;
  state.hintsLeft = allowance === null ? state.level.hints : allowance;
  state.hintsUsed = 0;
  state.misses = 0;
  state.finished = false;
  state.hintDifference = null;
  state.demoHint = false;
  state.miss = null;
  state.elapsedBase = options.elapsedSeconds || 0;
  state.startedAt = performance.now();
  state.frozen = Boolean(options.freeze);
  winOverlay.classList.remove('show');

  if (state.modeId === 'blitz' && !options.keepBlitzClock) {
    state.blitzDeadlineAt = performance.now() + BLITZ_START_SECONDS * 1000;
    state.blitzFrozenLeft = options.blitzSecondsLeft ?? null;
    if (state.blitzFrozenLeft !== null) {
      state.blitzDeadlineAt = performance.now() + state.blitzFrozenLeft * 1000;
    }
    state.blitzScenesCleared = 0;
  }
  if (options.preFound) {
    // Stage a mid-hunt frame: ring a spread of differences already found.
    const spread = state.scene.differences
      .slice()
      .sort((a, b) => a.x + a.y * 0.6 - (b.x + b.y * 0.6));
    for (const difference of spread.slice(0, options.preFound)) {
      state.foundIds.add(difference.id);
    }
  }
  if (options.score !== undefined) state.score = options.score;
  if (options.streak) streakTracker.restoreStreak(options.streak, performance.now());
  else if (!options.keepStreak) streakTracker.breakStreak();
  if (options.showHint) {
    state.hintDifference = chooseHintTarget(state.scene.differences, state.foundIds, () => 0.35);
    state.hintsLeft = Math.max(0, state.hintsLeft - 1);
    state.hintsUsed = 1;
    state.demoHint = true;
  }
  if (options.showMiss) {
    state.miss = { x: PANEL_WIDTH * 0.72, y: PANEL_HEIGHT * 0.3, side: 'twin', atMs: performance.now() };
    state.misses = 1;
  }
  renderLevelMap(els.levelMap, state.level.index, state.completedStars, (picked) => {
    sound.playClick();
    if (state.modeId === 'daily') state.modeId = 'campaign';
    loadLevel(picked);
  });
  document.title =
    `Double Take — Level ${state.level.number}/${TOTAL_LEVELS} · ${state.level.sceneName} · ` +
    `${TOTAL_DIFFERENCES} differences in ${TOTAL_LEVELS} scenes, ${TOTAL_WORLDS} worlds`;
  drawPanels();
  refreshHud();
  announce(
    `Level ${state.level.number} of ${TOTAL_LEVELS}: ${state.level.worldName}, ` +
    `${state.level.sceneName}. ${state.level.differences} differences to find. ` +
    `${modeById(state.modeId).name} mode.`,
  );
}

function setMode(modeId) {
  if (!isValidMode(modeId)) return;
  sound.playClick();
  state.modeId = modeId;
  state.blitzFrozenLeft = null;
  if (modeId === 'daily') {
    loadLevel(dailyLevelNumber());
    showToast(els, `📅 ${dailyLabel()} — Level ${state.level.number}: ${state.level.sceneName}`);
  } else if (modeId === 'blitz') {
    loadLevel(state.level.number);
    showToast(els, `⚡ Blitz: ${BLITZ_START_SECONDS}s on the clock, +${BLITZ_FIND_BONUS_SECONDS}s per find`);
  } else if (modeId === 'zen') {
    loadLevel(state.level.number);
    showToast(els, '🍵 Zen: no penalties, free hints');
  } else {
    loadLevel(state.level.number);
    showToast(els, `🗺️ Campaign: ${TOTAL_LEVELS} scenes, ${TOTAL_DIFFERENCES} differences`);
  }
}

function finishLevel() {
  state.finished = true;
  state.elapsedBase = elapsedSeconds();
  const elapsed = state.elapsedBase;
  const stars = starsForFinish(elapsed, state.level.parSeconds, state.hintsUsed, state.misses);
  const bonus = rules().parPressure ? timeBonusForFinish(elapsed, state.level.parSeconds) : 0;
  state.score += bonus;
  const previousBest = state.completedStars.get(state.level.index) || 0;
  state.completedStars.set(state.level.index, Math.max(previousBest, stars));

  if (state.modeId === 'blitz') {
    // Blitz never stops at a card: bank the clear bonus and roll into
    // the next, deeper scene with the clock still running.
    state.blitzScenesCleared += 1;
    state.blitzDeadlineAt += BLITZ_CLEAR_BONUS_SECONDS * 1000;
    const clearedScene = state.level.sceneName;
    const nextNumber = state.level.number >= TOTAL_LEVELS ? 1 : state.level.number + 1;
    loadLevel(nextNumber, { keepBlitzClock: true, keepStreak: true });
    showToast(
      els,
      `⚡ ${clearedScene} clear! +${BLITZ_CLEAR_BONUS_SECONDS}s · ` +
      `${state.blitzScenesCleared} scene${state.blitzScenesCleared === 1 ? '' : 's'} this blitz`,
    );
    sound.playLevelComplete();
    return;
  }

  const campaignDone = state.completedStars.size >= TOTAL_LEVELS;
  document.getElementById('win-title').textContent = campaignDone
    ? '🏆 Campaign complete!'
    : `${state.level.sceneName} clear!`;
  document.getElementById('win-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  document.getElementById('win-stats').innerHTML =
    `All ${state.level.differences} differences ringed in <b>${formatClock(elapsed)}</b> ` +
    `(par ${formatClock(state.level.parSeconds)}${bonus ? `, +${bonus} time bonus` : ''}).<br>` +
    `Score <b>${state.score.toLocaleString('en-US')}</b> · ` +
    `${state.completedStars.size}/${TOTAL_LEVELS} scenes cleared · ` +
    `${TOTAL_DIFFERENCES} differences in the full campaign.`;
  document.getElementById('win-next-button').textContent =
    state.level.number >= TOTAL_LEVELS ? 'Back to Level 1 →' : `Level ${state.level.number + 1} →`;
  winOverlay.classList.add('show');
  if (campaignDone) sound.playCampaignWin();
  else sound.playLevelComplete();
  renderLevelMap(els.levelMap, state.level.index, state.completedStars, (picked) => loadLevel(picked));
  refreshHud();
  announce(`Scene clear. ${stars} stars.`);
}

function finishBlitz() {
  state.finished = true;
  state.blitzFrozenLeft = 0;
  document.getElementById('win-title').textContent = '⚡ Blitz over!';
  document.getElementById('win-stars').textContent =
    '⭐'.repeat(Math.min(3, state.blitzScenesCleared)) +
    '☆'.repeat(Math.max(0, 3 - state.blitzScenesCleared));
  document.getElementById('win-stats').innerHTML =
    `You cleared <b>${state.blitzScenesCleared} scene${state.blitzScenesCleared === 1 ? '' : 's'}</b> ` +
    `and reached Level ${state.level.number}/${TOTAL_LEVELS} (${state.level.sceneName}) ` +
    `with ${state.foundIds.size}/${state.level.differences} ringed.<br>` +
    `Blitz score <b>${state.score.toLocaleString('en-US')}</b> · ` +
    `${TOTAL_DIFFERENCES} differences wait across ${TOTAL_LEVELS} scenes.`;
  document.getElementById('win-next-button').textContent = 'Blitz again →';
  winOverlay.classList.add('show');
  sound.playCampaignWin();
  refreshHud();
  announce('Blitz over.');
}

function attemptMark(x, y, side) {
  if (state.finished || state.codexOpen) return 'finished';
  const unfound = state.scene.differences.filter((difference) => !state.foundIds.has(difference.id));
  const hit = unfound
    .map((difference) => ({ difference, distance: Math.hypot(difference.x - x, difference.y - y) }))
    .filter(({ difference, distance }) => distance <= difference.radius + 8)
    .sort((a, b) => a.distance - b.distance)[0];
  if (!hit) {
    const alreadyFound = state.scene.differences.some(
      (difference) => state.foundIds.has(difference.id) &&
        Math.hypot(difference.x - x, difference.y - y) <= difference.radius + 8,
    );
    if (alreadyFound) return 'already-found';
    state.misses += 1;
    const penalty = rules().missPenalty;
    state.score = Math.max(0, state.score - penalty);
    streakTracker.breakStreak();
    state.miss = { x, y, side, atMs: performance.now() };
    sound.playMiss();
    showToast(els, penalty ? `✖ Miss — −${penalty}, streak broken` : '✖ Miss — zen, no penalty');
    drawPanels();
    refreshHud();
    window.setTimeout(() => drawPanels(), 700);
    return 'miss';
  }
  const { difference } = hit;
  state.foundIds.add(difference.id);
  if (state.hintDifference && state.hintDifference.id === difference.id) {
    state.hintDifference = null;
    state.demoHint = false;
  }
  const streak = streakTracker.registerFind(performance.now());
  const points = pointsForFind(streak) * rules().scoreMultiplier;
  state.score += points;
  if (state.modeId === 'blitz') {
    state.blitzDeadlineAt += BLITZ_FIND_BONUS_SECONDS * 1000;
  }
  sound.playFind(streak);
  const remain = state.level.differences - state.foundIds.size;
  showToast(
    els,
    remain > 0
      ? `✓ Found: ${difference.label} · +${points}` +
        `${streak >= 2 ? ` · 🔥×${streak}` : ''}` +
        `${state.modeId === 'blitz' ? ` · +${BLITZ_FIND_BONUS_SECONDS}s` : ''} · ${remain} remain`
      : `✓ Found: ${difference.label} · +${points}`,
  );
  announce(`Found: ${difference.label}. ${remain} remain.`);
  drawPanels();
  refreshHud();
  if (remain === 0) finishLevel();
  return 'found';
}

function useHint() {
  if (state.finished || state.codexOpen || state.hintsLeft <= 0) return null;
  const target = chooseHintTarget(state.scene.differences, state.foundIds, Math.random);
  if (!target) return null;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  const penalty = rules().hintPenalty;
  state.score = Math.max(0, state.score - penalty);
  state.hintDifference = target;
  state.demoHint = false;
  state.hintUntil = performance.now() + 2600;
  sound.playHint();
  showToast(els, penalty
    ? `💡 Hint ringed one hiding difference · −${penalty}`
    : '💡 Hint ringed one hiding difference · free in zen');
  drawPanels();
  refreshHud();
  const pulse = () => {
    drawPanels();
    if (performance.now() < state.hintUntil && state.hintDifference) {
      window.requestAnimationFrame(pulse);
    } else {
      state.hintDifference = null;
      drawPanels();
    }
  };
  window.requestAnimationFrame(pulse);
  return target;
}

function nextLevel() {
  sound.playClick();
  if (state.modeId === 'blitz' && state.finished) {
    state.blitzFrozenLeft = null;
    loadLevel(state.level.number);
    return;
  }
  if (state.modeId === 'daily') state.modeId = 'campaign';
  loadLevel(state.level.number >= TOTAL_LEVELS ? 1 : state.level.number + 1);
}

function toggleCodex(force) {
  state.codexOpen = force !== undefined ? force : !state.codexOpen;
  if (state.codexOpen) {
    renderCodex(codexOverlay, state.completedStars, state.score);
    const closeButton = document.getElementById('codex-close-button');
    if (closeButton) closeButton.addEventListener('click', () => toggleCodex(false));
  }
  codexOverlay.classList.toggle('show', state.codexOpen);
  sound.playClick();
}

function canvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_HEIGHT,
  };
}

for (const [canvas, side] of [[canvasOriginal, 'original'], [canvasTwin, 'twin']]) {
  canvas.addEventListener('pointerdown', (event) => {
    const point = canvasPoint(event, canvas);
    state.crosshair = { panel: side, x: point.x, y: point.y, active: false };
    attemptMark(point.x, point.y, side);
  });
}

document.getElementById('hint-button').addEventListener('click', useHint);
document.getElementById('restart-button').addEventListener('click', () => {
  sound.playClick();
  state.blitzFrozenLeft = null;
  loadLevel(state.level.number);
});
document.getElementById('next-button').addEventListener('click', nextLevel);
document.getElementById('mute-button').addEventListener('click', () => {
  sound.toggleMute();
  refreshHud();
});
document.getElementById('codex-button').addEventListener('click', () => toggleCodex());
document.getElementById('win-next-button').addEventListener('click', nextLevel);
document.getElementById('win-replay-button').addEventListener('click', () => {
  state.blitzFrozenLeft = null;
  loadLevel(state.level.number);
});
els.modeTabs.addEventListener('click', (event) => {
  const tab = event.target.closest('[data-mode]');
  if (tab) setMode(tab.dataset.mode);
});

attachKeyboardControls({
  moveCrosshair(dx, dy) {
    state.crosshair.active = true;
    state.crosshair.x = Math.min(PANEL_WIDTH - 8, Math.max(8, state.crosshair.x + dx));
    state.crosshair.y = Math.min(PANEL_HEIGHT - 8, Math.max(8, state.crosshair.y + dy));
    drawPanels();
  },
  switchPanel() {
    state.crosshair.active = true;
    state.crosshair.panel = state.crosshair.panel === 'original' ? 'twin' : 'original';
    drawPanels();
  },
  markCrosshair() {
    state.crosshair.active = true;
    attemptMark(state.crosshair.x, state.crosshair.y, state.crosshair.panel);
  },
  useHint,
  restartLevel: () => loadLevel(state.level.number),
  nextLevel,
  toggleMute: () => {
    sound.toggleMute();
    refreshHud();
  },
  toggleCodex: () => toggleCodex(),
  closeCodex: () => toggleCodex(false),
  pickLevel: (number) => loadLevel(number),
});

// The clock: HUD refresh four times a second; canvas only repaints on
// state changes, hint pulses and miss fades. Blitz expiry ends the run.
window.setInterval(() => {
  if (state.modeId === 'blitz' && !state.finished && !state.frozen &&
      state.blitzFrozenLeft === null && blitzSecondsLeft() <= 0) {
    finishBlitz();
    return;
  }
  refreshHud();
}, 250);

// Deep-link staging: ?level=33&found=6&hint=1&score=4850&streak=6&time=74
// &mode=blitz&blitz=47&codex=1&freeze=1
const params = new URLSearchParams(window.location.search);
if (isValidMode(params.get('mode'))) state.modeId = params.get('mode');
const startLevel = state.modeId === 'daily' && !params.has('level')
  ? levelByNumber(dailyLevelNumber())
  : levelByNumber(Number(params.get('level')) || 1);
if (params.has('level') || state.modeId !== 'campaign') {
  // A mid-campaign frame: earlier scenes already carry their stars.
  for (let index = 0; index < startLevel.index; index += 1) {
    state.completedStars.set(index, index % 4 === 3 ? 2 : 3);
  }
}
loadLevel(startLevel.number, {
  preFound: Math.min(startLevel.differences - 1, Number(params.get('found')) || 0),
  showHint: params.get('hint') === '1',
  showMiss: params.get('miss') === '1',
  score: params.has('score') ? Number(params.get('score')) : 0,
  streak: Number(params.get('streak')) || 0,
  elapsedSeconds: Number(params.get('time')) || 0,
  blitzSecondsLeft: params.has('blitz') ? Number(params.get('blitz')) : null,
  freeze: params.get('freeze') === '1',
});
if (params.get('codex') === '1') toggleCodex(true);

// A small handle for automated play-testing in a headless browser.
window.__doubleTake = {
  snapshot() {
    return {
      level: state.level.number,
      world: state.level.worldName,
      scene: state.level.sceneName,
      mode: state.modeId,
      differences: state.level.differences,
      found: state.foundIds.size,
      remain: state.level.differences - state.foundIds.size,
      score: state.score,
      streak: streakTracker.streak,
      hintsLeft: state.hintsLeft,
      misses: state.misses,
      finished: state.finished,
      codexOpen: state.codexOpen,
      blitzSecondsLeft: Math.round(blitzSecondsLeft()),
      blitzScenesCleared: state.blitzScenesCleared,
      clearedScenes: state.completedStars.size,
      totalLevels: TOTAL_LEVELS,
      totalDifferences: TOTAL_DIFFERENCES,
      totalWorlds: TOTAL_WORLDS,
    };
  },
  differencePositions() {
    return state.scene.differences.map((difference) => ({
      id: difference.id,
      x: difference.x,
      y: difference.y,
      radius: difference.radius,
      found: state.foundIds.has(difference.id),
      label: difference.label,
      mutation: difference.mutation,
    }));
  },
  loadLevel,
  attemptMark,
  useHint,
  setMode,
  toggleCodex,
};
