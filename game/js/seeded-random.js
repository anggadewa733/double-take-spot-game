// Seeded random: every scene is generated from its level seed, so the
// original and its twin always line up pixel for pixel and a level plays
// identically on every visit. Mulberry32 is tiny, fast and good enough
// for scattering market stalls and fireflies.

export function makeSeededRandom(seed) {
  let state = seed >>> 0;
  function nextFloat() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next: nextFloat,
    range(min, max) {
      return min + nextFloat() * (max - min);
    },
    int(min, maxInclusive) {
      return min + Math.floor(nextFloat() * (maxInclusive - min + 1));
    },
    pick(list) {
      return list[Math.floor(nextFloat() * list.length)];
    },
    chance(probability) {
      return nextFloat() < probability;
    },
    shuffle(list) {
      const copy = list.slice();
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(nextFloat() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
}

export function seededShuffle(seed, list) {
  return makeSeededRandom(seed).shuffle(list);
}

export function hashSceneName(name) {
  let hash = 2166136261;
  for (let i = 0; i < name.length; i += 1) {
    hash ^= name.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
