// Mode rules: four ways to hunt the same 72 scenes. Campaign is the
// scored 828-difference march with par clocks and stars. Zen removes
// every penalty — no miss cost, free hints, no par pressure. Daily
// deals one date-seeded scene to everyone on the same day. Blitz is a
// 90-second countdown where every find buys time and clearing a scene
// rolls straight into the next, deeper one.

import { TOTAL_LEVELS, levelByNumber } from './level-catalogue.js';

export const MODES = [
  {
    id: 'campaign',
    name: 'Campaign',
    icon: '🗺️',
    blurb: '72 scenes · 828 differences · par clock, streaks, stars',
  },
  {
    id: 'zen',
    name: 'Zen',
    icon: '🍵',
    blurb: 'No penalties, free hints, hunt at your own pace',
  },
  {
    id: 'daily',
    name: 'Daily',
    icon: '📅',
    blurb: 'One date-seeded scene, the same for everyone today',
  },
  {
    id: 'blitz',
    name: 'Blitz',
    icon: '⚡',
    blurb: '90-second countdown · +4s per find · +12s per scene cleared',
  },
];

export const BLITZ_START_SECONDS = 90;
export const BLITZ_FIND_BONUS_SECONDS = 4;
export const BLITZ_CLEAR_BONUS_SECONDS = 12;
export const ZEN_HINTS = 9;

export function modeById(id) {
  return MODES.find((mode) => mode.id === id) || MODES[0];
}

export function isValidMode(id) {
  return MODES.some((mode) => mode.id === id);
}

// The daily scene: hash the calendar date so every player opening the
// game today lands on the same level, and tomorrow deals a new one.
export function dailyLevelNumber(date = new Date()) {
  const stamp = date.getFullYear() * 372 + (date.getMonth() + 1) * 31 + date.getDate();
  let hash = stamp >>> 0;
  hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);
  hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);
  hash = (hash ^ (hash >>> 16)) >>> 0;
  return (hash % TOTAL_LEVELS) + 1;
}

export function dailyLevel(date = new Date()) {
  return levelByNumber(dailyLevelNumber(date));
}

export function dailyLabel(date = new Date()) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `Daily · ${date.getDate()} ${months[date.getMonth()]}`;
}

// Per-mode rule switches the main loop consults instead of branching on
// mode names all over the scoring code.
export function rulesForMode(modeId) {
  switch (modeId) {
    case 'zen':
      return {
        missPenalty: 0,
        hintPenalty: 0,
        hintAllowance: ZEN_HINTS,
        parPressure: false,
        countdown: false,
        scoreMultiplier: 1,
      };
    case 'blitz':
      return {
        missPenalty: 25,
        hintPenalty: 50,
        hintAllowance: 2,
        parPressure: false,
        countdown: true,
        scoreMultiplier: 2,
      };
    case 'daily':
      return {
        missPenalty: 25,
        hintPenalty: 50,
        hintAllowance: null, // the level's own allowance
        parPressure: true,
        countdown: false,
        scoreMultiplier: 1,
      };
    default: // campaign
      return {
        missPenalty: 25,
        hintPenalty: 50,
        hintAllowance: null,
        parPressure: true,
        countdown: false,
        scoreMultiplier: 1,
      };
  }
}

export function blitzClockLabel(secondsLeft) {
  const safe = Math.max(0, Math.ceil(secondsLeft));
  return `⚡ ${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')} left`;
}
