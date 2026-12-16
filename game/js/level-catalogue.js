// Level catalogue: six hand-named worlds, six scenes each, 36 levels.
// Difficulty ramps across the whole campaign: early scenes hide 7 changed
// details, the snowglobe finale hides 14, and par times stretch to match.

export const WORLDS = [
  { id: 'market', name: 'Sunny Market', icon: '🧺', tagline: 'Stalls, spice pyramids and one very smug ginger cat.' },
  { id: 'harbor', name: 'Harbor Dusk', icon: '⚓', tagline: 'Boats, buoys and a lighthouse that blinks twice.' },
  { id: 'cafe', name: 'Cat Café', icon: '☕', tagline: 'Twelve cats, nine cakes, zero respect for your table.' },
  { id: 'festival', name: 'Night Festival', icon: '🎡', tagline: 'Lanterns, prize booths and fireworks over the wheel.' },
  { id: 'forest', name: 'Mushroom Forest', icon: '🍄', tagline: 'Fireflies, acorn houses and owls keeping score.' },
  { id: 'snow', name: 'Snowy Village', icon: '❄️', tagline: 'Cocoa stands and snowmen under a green aurora.' },
];

const SCENE_NAMES = {
  market: ['Dawn Stalls', 'Spice Row', 'Fruit Pyramids', "Baker's Corner", 'Flower Arcade', 'Noon Bazaar'],
  harbor: ['First Light Pier', 'Sail Loft Row', 'Fishmarket Steps', 'Lighthouse Point', 'Tidepool Docks', 'Harbor Dusk'],
  cafe: ['Window Seats', 'Pastry Case', 'Bookshelf Nook', 'Sunbeam Corner', 'Milk & Honey', 'Cat Café Royale'],
  festival: ['Lantern Gate', 'Carousel Row', 'Firework Field', 'Prize Booths', 'Ferris Lights', 'Midnight Fair'],
  forest: ['Mushroom Ring', 'Firefly Hollow', 'Owl Library', 'Fern Grotto', 'Acorn Village', 'Moonlit Canopy'],
  snow: ['First Snow Lane', 'Cocoa Stand', 'Pinewood Market', 'Ice Rink Row', 'Aurora Village', 'Snowglobe Finale'],
};

export function differencesForLevel(levelIndex) {
  // 7 differences on level 1, rising by one roughly every five levels to
  // 14 on level 36: a gentle ramp the hunt can keep up with.
  return 7 + Math.round(levelIndex / 5);
}

export function parSecondsForLevel(levelIndex) {
  return 55 + differencesForLevel(levelIndex) * 9 + Math.floor(levelIndex / 6) * 10;
}

export function buildLevelCatalogue() {
  const levels = [];
  WORLDS.forEach((world, worldIndex) => {
    SCENE_NAMES[world.id].forEach((sceneName, sceneIndex) => {
      const index = worldIndex * 6 + sceneIndex;
      levels.push({
        index,
        number: index + 1,
        worldId: world.id,
        worldName: world.name,
        worldIcon: world.icon,
        sceneName,
        differences: differencesForLevel(index),
        parSeconds: parSecondsForLevel(index),
        hints: index < 12 ? 3 : 2,
        seed: 0x9e3779b9 ^ (index * 2654435761) ^ (worldIndex * 40503),
      });
    });
  });
  return levels;
}

export const LEVELS = buildLevelCatalogue();
export const TOTAL_LEVELS = LEVELS.length;
export const TOTAL_DIFFERENCES = LEVELS.reduce((sum, level) => sum + level.differences, 0);
export const TOTAL_WORLDS = WORLDS.length;

export function levelByNumber(number) {
  const clamped = Math.min(TOTAL_LEVELS, Math.max(1, Math.round(number) || 1));
  return LEVELS[clamped - 1];
}

export const SCENES_PER_WORLD = 6;

export function worldForLevel(level) {
  return WORLDS.find((world) => world.id === level.worldId);
}

export function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
