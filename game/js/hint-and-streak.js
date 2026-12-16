// Hint and streak rules: scoring lives here so the main loop stays about
// input and drawing. Quick consecutive finds build a streak flame worth
// bonus points; a miss breaks it; a hint rings one hiding difference.

export const FIND_POINTS = 100;
export const STREAK_STEP_POINTS = 25;
export const MISS_PENALTY = 25;
export const HINT_PENALTY = 50;
export const STREAK_WINDOW_MS = 6000;

export function createStreakTracker() {
  let streak = 0;
  let lastFindAt = 0;
  return {
    get streak() {
      return streak;
    },
    registerFind(nowMs) {
      streak = nowMs - lastFindAt <= STREAK_WINDOW_MS ? streak + 1 : 1;
      lastFindAt = nowMs;
      return streak;
    },
    breakStreak() {
      streak = 0;
    },
    restoreStreak(value, nowMs) {
      streak = Math.max(0, value);
      lastFindAt = nowMs;
    },
  };
}

export function pointsForFind(streak) {
  return FIND_POINTS + Math.max(0, streak - 1) * STREAK_STEP_POINTS;
}

export function chooseHintTarget(differences, foundIds, random) {
  const hiding = differences.filter((difference) => !foundIds.has(difference.id));
  if (hiding.length === 0) return null;
  return hiding[Math.floor(random() * hiding.length)];
}

export function starsForFinish(elapsedSeconds, parSeconds, hintsUsed, misses) {
  let stars = 1;
  if (elapsedSeconds <= parSeconds) stars += 1;
  if (elapsedSeconds <= parSeconds * 0.7 && hintsUsed === 0 && misses <= 2) stars += 1;
  return stars;
}

export function timeBonusForFinish(elapsedSeconds, parSeconds) {
  return Math.max(0, Math.round((parSeconds - elapsedSeconds) * 2));
}

export const ON_FIRE_STREAK = 5;

export function streakFlameLabel(streak) {
  if (streak >= ON_FIRE_STREAK) return `🔥×${streak} ON FIRE`;
  if (streak >= 2) return `🔥×${streak} streak`;
  return 'streak —';
}
