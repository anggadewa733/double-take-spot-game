// HUD renderer: everything the frame advertises — level depth out of
// 72, the 828-difference total, found/remain counter, timer against par
// (or the blitz countdown), score, streak flame, hint count, mode tabs,
// progress dots and the 72-stop campaign map grouped by its 8 worlds.

import {
  LEVELS,
  TOTAL_DIFFERENCES,
  TOTAL_LEVELS,
  TOTAL_WORLDS,
  WORLDS,
  formatClock,
} from './level-catalogue.js';
import { MODES, blitzClockLabel, modeById } from './mode-rules.js';
import { streakFlameLabel } from './hint-and-streak.js';

export function collectHudElements(root = document) {
  const byId = (id) => root.getElementById(id);
  return {
    levelBadge: byId('level-badge'),
    modeBadge: byId('mode-badge'),
    sceneTitle: byId('scene-title'),
    depthLine: byId('depth-line'),
    foundCounter: byId('found-counter'),
    remainCounter: byId('remain-counter'),
    timer: byId('timer'),
    parBarFill: byId('par-bar-fill'),
    parLabel: byId('par-label'),
    score: byId('score'),
    streak: byId('streak'),
    hintButton: byId('hint-button'),
    muteButton: byId('mute-button'),
    progressDots: byId('progress-dots'),
    levelMap: byId('level-map'),
    modeTabs: byId('mode-tabs'),
    toast: byId('toast'),
  };
}

export function renderHud(els, state) {
  const {
    level, modeId, foundCount, elapsedSeconds, blitzSecondsLeft,
    score, streak, hintsLeft, muted, dailyTag,
  } = state;
  const remain = level.differences - foundCount;
  const mode = modeById(modeId);
  els.levelBadge.textContent = `Level ${level.number}/${TOTAL_LEVELS}`;
  els.modeBadge.textContent = dailyTag || `${mode.icon} ${mode.name}`;
  els.sceneTitle.textContent =
    `${level.worldIcon} ${level.worldName} · ${level.sceneName}`;
  els.depthLine.textContent =
    `${TOTAL_DIFFERENCES} differences · ${TOTAL_LEVELS} scenes · ` +
    `${TOTAL_WORLDS} worlds · 4 modes · ${level.differences} to find here`;
  els.foundCounter.textContent = `Found ${foundCount}`;
  els.remainCounter.textContent = `${remain} remain`;
  if (modeId === 'blitz') {
    els.timer.textContent = blitzClockLabel(blitzSecondsLeft);
    els.timer.classList.toggle('danger', blitzSecondsLeft <= 15);
    const fraction = Math.max(0, Math.min(1, blitzSecondsLeft / 90));
    els.parBarFill.style.width = `${fraction * 100}%`;
    els.parBarFill.classList.toggle('over-par', blitzSecondsLeft <= 15);
    els.parLabel.textContent = '+4s per find · +12s per scene';
  } else {
    els.timer.textContent = `⏱ ${formatClock(elapsedSeconds)}`;
    els.timer.classList.remove('danger');
    const parFraction = Math.min(1, elapsedSeconds / level.parSeconds);
    els.parBarFill.style.width = `${(1 - parFraction) * 100}%`;
    els.parBarFill.classList.toggle('over-par', elapsedSeconds > level.parSeconds);
    els.parLabel.textContent = modeId === 'zen'
      ? 'zen pace · no par pressure'
      : elapsedSeconds > level.parSeconds
        ? `over par ${formatClock(level.parSeconds)}`
        : `par ${formatClock(level.parSeconds)}`;
  }
  els.score.textContent = `⭐ ${score.toLocaleString('en-US')}`;
  els.streak.textContent = streakFlameLabel(streak);
  els.streak.classList.toggle('hot', streak >= 2);
  els.hintButton.textContent = modeId === 'zen'
    ? `💡 Hint ×${hintsLeft} free`
    : `💡 Hint ×${hintsLeft} −50`;
  els.hintButton.disabled = hintsLeft <= 0 || remain <= 0;
  els.muteButton.textContent = muted ? '🔇' : '🔊';
  els.muteButton.title = muted ? 'Unmute (M)' : 'Mute (M)';
  renderProgressDots(els.progressDots, level.differences, foundCount);
  renderModeTabs(els.modeTabs, modeId);
}

export function renderModeTabs(container, activeModeId) {
  if (!container) return;
  if (container.childElementCount !== MODES.length) {
    container.replaceChildren();
    for (const mode of MODES) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'mode-tab';
      tab.dataset.mode = mode.id;
      tab.textContent = `${mode.icon} ${mode.name}`;
      tab.title = mode.blurb;
      container.append(tab);
    }
  }
  [...container.children].forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.mode === activeModeId);
  });
}

export function renderProgressDots(container, total, foundCount) {
  if (container.childElementCount !== total) {
    container.replaceChildren();
    for (let i = 0; i < total; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'progress-dot';
      container.append(dot);
    }
  }
  [...container.children].forEach((dot, i) => {
    dot.classList.toggle('filled', i < foundCount);
  });
}

export function renderLevelMap(container, currentIndex, completedStars, onPickLevel) {
  container.replaceChildren();
  for (const world of WORLDS) {
    const group = document.createElement('div');
    group.className = 'map-world';
    const label = document.createElement('span');
    label.className = 'map-world-label';
    label.textContent = `${world.icon} ${world.name}`;
    group.append(label);
    const stops = document.createElement('div');
    stops.className = 'map-stops';
    for (const level of LEVELS.filter((candidate) => candidate.worldId === world.id)) {
      const stop = document.createElement('button');
      stop.type = 'button';
      stop.className = 'map-stop';
      stop.textContent = String(level.number);
      stop.title =
        `Level ${level.number}: ${level.sceneName} — ${level.differences} differences`;
      stop.classList.toggle('current', level.index === currentIndex);
      const stars = completedStars.get(level.index);
      if (stars) {
        stop.classList.add('done');
        stop.textContent = `${level.number}${'★'.repeat(stars)}`;
      }
      stop.addEventListener('click', () => onPickLevel(level.number));
      stops.append(stop);
    }
    group.append(stops);
    container.append(group);
  }
}

let toastTimer = null;
export function showToast(els, message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => els.toast.classList.remove('show'), 1900);
}
