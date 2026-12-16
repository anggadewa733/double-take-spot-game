// Difference generator: builds one dense procedural scene per level from
// its seed — a jittered grid of ninety-six props plus a sprinkled second
// layer, roughly 140 props edge to edge over a painted backdrop — then
// quietly mutates a chosen few in the twin: a recolour, a vanish, an
// extra stripe, a flip, a growth spurt, a shrink, a swap, a trim change.
// Eight mutation kinds across 72 scenes make the 828 differences.

import { makeSeededRandom } from './seeded-random.js';
import { MARKET_PALETTE, MARKET_PROPS, paintMarketBackground } from './scene-painter-market.js';
import { HARBOR_PALETTE, HARBOR_PROPS, paintHarborBackground } from './scene-painter-harbor.js';
import { CAFE_PALETTE, CAFE_PROPS, paintCafeBackground } from './scene-painter-cafe.js';
import { FESTIVAL_PALETTE, FESTIVAL_PROPS, paintFestivalBackground } from './scene-painter-festival.js';
import { FOREST_PALETTE, FOREST_PROPS, paintForestBackground } from './scene-painter-forest.js';
import { SNOW_PALETTE, SNOW_PROPS, paintSnowBackground } from './scene-painter-snow.js';
import { DESERT_PALETTE, DESERT_PROPS, paintDesertBackground } from './scene-painter-desert.js';
import { SPACE_PALETTE, SPACE_PROPS, paintSpaceBackground } from './scene-painter-space.js';

export const PANEL_WIDTH = 612;
export const PANEL_HEIGHT = 459;

const WORLD_KITS = {
  market: { props: MARKET_PROPS, palette: MARKET_PALETTE, paintBackground: paintMarketBackground },
  harbor: { props: HARBOR_PROPS, palette: HARBOR_PALETTE, paintBackground: paintHarborBackground },
  cafe: { props: CAFE_PROPS, palette: CAFE_PALETTE, paintBackground: paintCafeBackground },
  festival: { props: FESTIVAL_PROPS, palette: FESTIVAL_PALETTE, paintBackground: paintFestivalBackground },
  forest: { props: FOREST_PROPS, palette: FOREST_PALETTE, paintBackground: paintForestBackground },
  snow: { props: SNOW_PROPS, palette: SNOW_PALETTE, paintBackground: paintSnowBackground },
  desert: { props: DESERT_PROPS, palette: DESERT_PALETTE, paintBackground: paintDesertBackground },
  space: { props: SPACE_PROPS, palette: SPACE_PALETTE, paintBackground: paintSpaceBackground },
};

const FLIPPABLE_KINDS = new Set([
  'cat', 'boat', 'bird', 'flag', 'book', 'fish', 'house',
  'palm', 'rocket', 'telescope',
]);

export const MUTATION_KINDS = [
  'recolour', 'vanish', 'extra-stripe', 'flip',
  'grow', 'shrink', 'swap', 'accent-swap',
];

export const MUTATION_LABELS = {
  recolour: 'changed colour',
  vanish: 'vanished',
  'extra-stripe': 'grew a stripe',
  flip: 'turned around',
  grow: 'grew',
  shrink: 'shrank',
  swap: 'became something else',
  'accent-swap': 'changed its trim',
};

export function scatterSceneElements(level, kit, rng) {
  const columns = 12;
  const rows = 8;
  const cellWidth = PANEL_WIDTH / columns;
  const cellHeight = PANEL_HEIGHT / rows;
  const elements = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const [color, accent] = rng.pick(kit.palette);
      elements.push({
        kind: rng.pick(kit.props),
        x: (col + 0.5) * cellWidth + rng.range(-10, 10),
        y: (row + 0.5) * cellHeight + rng.range(-8, 8),
        // Props grow toward the viewer: small near the horizon, chunky
        // in the foreground, so the frame reads with depth.
        size: 37 + row * 4.1 + rng.range(-5, 7),
        color,
        accent,
        flip: rng.chance(0.5),
        detail: rng.chance(0.16),
      });
    }
  }
  // A second, smaller layer sprinkled between the grid props keeps every
  // gap busy — this is a hidden-object hunt, not a gallery wall.
  for (let i = 0; i < 46; i += 1) {
    const [color, accent] = rng.pick(kit.palette);
    elements.push({
      kind: rng.pick(kit.props),
      x: rng.range(16, PANEL_WIDTH - 16),
      y: rng.range(18, PANEL_HEIGHT - 16),
      size: rng.range(21, 35),
      color,
      accent,
      flip: rng.chance(0.5),
      detail: rng.chance(0.16),
    });
  }
  elements.sort((a, b) => a.y - b.y);
  return elements;
}

function mutateElement(element, mutation, kit, rng) {
  const twin = { ...element };
  if (mutation === 'vanish') return null;
  if (mutation === 'recolour') {
    const choices = kit.palette.filter(([color]) => color !== element.color);
    [twin.color, twin.accent] = rng.pick(choices);
  } else if (mutation === 'accent-swap') {
    const choices = kit.palette.filter(([, accent]) => accent !== element.accent);
    twin.accent = rng.pick(choices)[1];
    twin.detail = true;
  } else if (mutation === 'extra-stripe') {
    twin.detail = !element.detail;
    if (!twin.detail) twin.accent = rng.pick(kit.palette)[1];
  } else if (mutation === 'flip') {
    if (FLIPPABLE_KINDS.has(element.kind)) twin.flip = !element.flip;
    else twin.color = rng.pick(kit.palette.filter(([color]) => color !== element.color))[0];
  } else if (mutation === 'grow') {
    twin.size = element.size * 1.42;
  } else if (mutation === 'shrink') {
    twin.size = element.size * 0.58;
  } else if (mutation === 'swap') {
    const choices = [...new Set(kit.props)].filter((kind) => kind !== element.kind);
    twin.kind = rng.pick(choices);
  }
  return twin;
}

export function differenceLabel(element, mutation) {
  return `the ${element.kind} ${MUTATION_LABELS[mutation] || 'changed'}`;
}

export function chooseDifferenceElements(elements, count, rng) {
  // Keep differences off the very edge so a found ring never clips the
  // panel frame; the hunt stays fair and the markers read cleanly. The
  // spacing requirement relaxes in steps so even the 16-difference
  // finale always finds room.
  const inFrame = elements
    .map((element, index) => ({ element, index }))
    .filter(({ element }) =>
      element.x > 46 && element.x < PANEL_WIDTH - 46 &&
      element.y > 46 && element.y < PANEL_HEIGHT - 46);
  const shuffled = rng.shuffle(inFrame);
  const chosen = [];
  for (const minDistance of [112, 88, 62, 0]) {
    for (const candidate of shuffled) {
      if (chosen.length >= count) break;
      if (chosen.some((picked) => picked.index === candidate.index)) continue;
      const farEnough = chosen.every((picked) => {
        const dx = picked.element.x - candidate.element.x;
        const dy = picked.element.y - candidate.element.y;
        return Math.hypot(dx, dy) >= minDistance;
      });
      if (farEnough) chosen.push(candidate);
    }
    if (chosen.length >= count) break;
  }
  return chosen;
}

export function buildScene(level) {
  const kit = WORLD_KITS[level.worldId];
  const rng = makeSeededRandom(level.seed);
  const elements = scatterSceneElements(level, kit, rng);
  const twinElements = elements.map((element) => ({ ...element }));
  const mutations = rng.shuffle(MUTATION_KINDS.concat(MUTATION_KINDS));
  const picked = chooseDifferenceElements(elements, level.differences, rng);
  const differences = picked.map(({ element, index }, order) => {
    const mutation = mutations[order % mutations.length];
    twinElements[index] = mutateElement(element, mutation, kit, rng);
    return {
      id: order,
      elementIndex: index,
      x: element.x,
      y: element.y,
      radius: Math.max(29, element.size * 0.66),
      mutation,
      label: differenceLabel(element, mutation),
    };
  });
  return {
    level,
    kit,
    elements,
    twinElements,
    differences,
    backgroundSeed: (level.seed ^ 0xba5eba11) >>> 0,
  };
}

// Campaign-wide mutation census for the codex ledger: build every scene
// from its seed and count what the twin actually did, so the ledger's
// numbers are measured, never typed in by hand.
export function mutationCensus(levels) {
  const counts = Object.fromEntries(MUTATION_KINDS.map((kind) => [kind, 0]));
  for (const level of levels) {
    for (const difference of buildScene(level).differences) {
      counts[difference.mutation] += 1;
    }
  }
  return counts;
}
