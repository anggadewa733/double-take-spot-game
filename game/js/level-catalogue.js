// Level catalogue: eight hand-named worlds, nine scenes each, 72 levels
// and 828 hidden differences in all. Difficulty ramps across the whole
// campaign: the dawn market hides 7 changed details, the orbital finale
// hides 16, and par times stretch to match. Every scene is generated
// from its seed, so the catalogue is the single source of depth truth —
// the HUD, the campaign map and the codex ledger all read from here.

export const WORLDS = [
  { id: 'market', name: 'Sunny Market', icon: '🧺', tagline: 'Stalls, spice pyramids and one very smug ginger cat.' },
  { id: 'harbor', name: 'Harbor Dusk', icon: '⚓', tagline: 'Boats, buoys and a lighthouse that blinks twice.' },
  { id: 'cafe', name: 'Cat Café', icon: '☕', tagline: 'Twelve cats, nine cakes, zero respect for your table.' },
  { id: 'festival', name: 'Night Festival', icon: '🎡', tagline: 'Lanterns, prize booths and fireworks over the wheel.' },
  { id: 'forest', name: 'Mushroom Forest', icon: '🍄', tagline: 'Fireflies, acorn houses and owls keeping score.' },
  { id: 'snow', name: 'Snowy Village', icon: '❄️', tagline: 'Cocoa stands and snowmen under a green aurora.' },
  { id: 'desert', name: 'Desert Oasis', icon: '🏜️', tagline: 'Pyramids, palms and mirages that move when blinked at.' },
  { id: 'space', name: 'Orbital Station', icon: '🚀', tagline: 'Rockets, ringed planets and telescopes pointed at trouble.' },
];

const SCENE_NAMES = {
  market: [
    'Dawn Stalls', 'Spice Row', 'Fruit Pyramids', "Baker's Corner",
    'Flower Arcade', 'Noon Bazaar', 'Lantern Alley', 'Cheese & Chatter',
    'Golden Hour Market',
  ],
  harbor: [
    'First Light Pier', 'Sail Loft Row', 'Fishmarket Steps',
    'Lighthouse Point', 'Tidepool Docks', 'Harbor Dusk', 'Foghorn Bay',
    'Regatta Morning', 'The Long Jetty',
  ],
  cafe: [
    'Window Seats', 'Pastry Case', 'Bookshelf Nook', 'Sunbeam Corner',
    'Milk & Honey', 'Cat Café Royale', 'Napkin Fort', 'Espresso Hour',
    'The Velvet Booth',
  ],
  festival: [
    'Lantern Gate', 'Carousel Row', 'Firework Field', 'Prize Booths',
    'Ferris Lights', 'Midnight Fair', 'Sparkler Parade', 'Candyfloss Row',
    'Grand Finale Sky',
  ],
  forest: [
    'Mushroom Ring', 'Firefly Hollow', 'Owl Library', 'Fern Grotto',
    'Acorn Village', 'Moonlit Canopy', 'Toadstool Terrace', 'Foxglove Path',
    'The Oldest Oak',
  ],
  snow: [
    'First Snow Lane', 'Cocoa Stand', 'Pinewood Market', 'Ice Rink Row',
    'Aurora Village', 'Snowglobe Finale', 'Reindeer Crossing',
    'Frozen Fountain', 'Midwinter Lights',
  ],
  desert: [
    'Oasis Gate', 'Pyramid Shadow', 'Palm Court', 'Dune Caravan',
    'Mirage Market', 'Sphinx Steps', 'Cactus Garden', 'Sunset Souk',
    'The Buried Temple',
  ],
  space: [
    'Launch Pad Nine', 'Ringed Planet', 'Telescope Deck', 'Comet Alley',
    'Moonbase Market', 'Starlight Dock', 'Nebula Nursery',
    'The Quiet Orbit', 'Orbital Finale',
  ],
};

export const SCENES_PER_WORLD = 9;

export function differencesForLevel(levelIndex) {
  // 7 differences on level 1, rising by one every eight levels to 16 on
  // the orbital finale: 828 differences across the 72-scene campaign.
  return 7 + Math.round(levelIndex / 8);
}

export function parSecondsForLevel(levelIndex) {
  return 50 + differencesForLevel(levelIndex) * 9 + Math.floor(levelIndex / 9) * 8;
}

export function hintsForLevel(levelIndex) {
  // Generous early, stingy late: three hints through the café, two after.
  return levelIndex < 27 ? 3 : 2;
}

export function buildLevelCatalogue() {
  const levels = [];
  WORLDS.forEach((world, worldIndex) => {
    SCENE_NAMES[world.id].forEach((sceneName, sceneIndex) => {
      const index = worldIndex * SCENES_PER_WORLD + sceneIndex;
      levels.push({
        index,
        number: index + 1,
        worldId: world.id,
        worldName: world.name,
        worldIcon: world.icon,
        worldTagline: world.tagline,
        sceneName,
        sceneInWorld: sceneIndex + 1,
        differences: differencesForLevel(index),
        parSeconds: parSecondsForLevel(index),
        hints: hintsForLevel(index),
        seed: (0x9e3779b9 ^ Math.imul(index + 1, 2654435761) ^ Math.imul(worldIndex + 1, 40503)) >>> 0,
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

export function worldForLevel(level) {
  return WORLDS.find((world) => world.id === level.worldId);
}

export function levelsInWorld(worldId) {
  return LEVELS.filter((level) => level.worldId === worldId);
}

export function differencesInWorld(worldId) {
  return levelsInWorld(worldId).reduce((sum, level) => sum + level.differences, 0);
}

export function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
