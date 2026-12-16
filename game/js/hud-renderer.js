// HUD renderer: everything the frame advertises — level depth, the
// found/remain counter, timer against par, score, streak flame, hint
// count, progress dots and the 36-stop level map grouped by world.

import { LEVELS, TOTAL_DIFFERENCES, TOTAL_LEVELS, WORLDS, formatClock } from './level-catalogue.js';
import { streakFlameLabel } from './hint-and-streak.js';

export function collectHudElements(root = document) {
  const byId = (id) => root.getElementById(id);
  return {
    levelBadge: byId('level-badge'),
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
    toast: byId('toast'),
  };
}

export function renderHud(els, state) {
  const { level, foundCount, elapsedSeconds, score, streak, hintsLeft, muted } = state;
  const remain = level.differences - foundCount;
  els.levelBadge.textContent = `Level ${level.number}/${TOTAL_LEVELS}`;
  els.sceneTitle.textContent = `${level.worldIcon} ${level.worldName} · ${level.sceneName}`;
  els.depthLine.textContent =
    `${TOTAL_DIFFERENCES} differences hidden in ${TOTAL_LEVELS} scenes · 6 worlds · ` +
    `${level.differences} to find here`;
  els.foundCounter.textContent = `Found ${foundCount}`;
  els.remainCounter.textContent = `${remain} remain`;
  els.timer.textContent = `⏱ ${formatClock(elapsedSeconds)}`;
  const parFraction = Math.min(1, elapsedSeconds / level.parSeconds);
  els.parBarFill.style.width = `${(1 - parFraction) * 100}%`;
  els.parBarFill.classList.toggle('over-par', elapsedSeconds > level.parSeconds);
  els.parLabel.textContent = elapsedSeconds > level.parSeconds
    ? `over par ${formatClock(level.parSeconds)}`
    : `par ${formatClock(level.parSeconds)}`;
  els.score.textContent = `⭐ ${score.toLocaleString('en-US')}`;
  els.streak.textContent = streakFlameLabel(streak);
  els.streak.classList.toggle('hot', streak >= 2);
  els.hintButton.textContent = `💡 Hint ×${hintsLeft} −50`;
  els.hintButton.disabled = hintsLeft <= 0 || remain <= 0;
  els.muteButton.textContent = muted ? '🔇 Muted' : '🔊 Sound';
  renderProgressDots(els.progressDots, level.differences, foundCount);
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
      stop.title = `Level ${level.number}: ${level.sceneName} — ${level.differences} differences`;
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
