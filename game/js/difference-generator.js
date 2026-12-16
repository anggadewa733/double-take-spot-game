// Difference generator: builds one dense procedural scene per level from
// its seed — a jittered grid of roughly eighty props over a painted
// backdrop, edge to edge — then quietly mutates a chosen few in the twin:
// a recolour, a vanish, an extra stripe, a flip, a growth spurt, a swap.

import { makeSeededRandom } from './seeded-random.js';
import { MARKET_PALETTE, MARKET_PROPS, paintMarketBackground } from './scene-painter-market.js';
import { HARBOR_PALETTE, HARBOR_PROPS, paintHarborBackground } from './scene-painter-harbor.js';
import { CAFE_PALETTE, CAFE_PROPS, paintCafeBackground } from './scene-painter-cafe.js';
import { FESTIVAL_PALETTE, FESTIVAL_PROPS, paintFestivalBackground } from './scene-painter-festival.js';
import { FOREST_PALETTE, FOREST_PROPS, paintForestBackground } from './scene-painter-forest.js';
import { SNOW_PALETTE, SNOW_PROPS, paintSnowBackground } from './scene-painter-snow.js';

export const PANEL_WIDTH = 612;
export const PANEL_HEIGHT = 459;

const WORLD_KITS = {
  market: { props: MARKET_PROPS, palette: MARKET_PALETTE, paintBackground: paintMarketBackground },
  harbor: { props: HARBOR_PROPS, palette: HARBOR_PALETTE, paintBackground: paintHarborBackground },
  cafe: { props: CAFE_PROPS, palette: CAFE_PALETTE, paintBackground: paintCafeBackground },
  festival: { props: FESTIVAL_PROPS, palette: FESTIVAL_PALETTE, paintBackground: paintFestivalBackground },
  forest: { props: FOREST_PROPS, palette: FOREST_PALETTE, paintBackground: paintForestBackground },
  snow: { props: SNOW_PROPS, palette: SNOW_PALETTE, paintBackground: paintSnowBackground },
};

const FLIPPABLE_KINDS = new Set(['cat', 'boat', 'bird', 'flag', 'book', 'fish', 'house']);
const MUTATION_KINDS = ['recolour', 'vanish', 'extra-stripe', 'flip', 'grow', 'swap', 'accent-swap'];

export function scatterSceneElements(level, kit, rng) {
  const columns = 11;
  const rows = 7;
  const cellWidth = PANEL_WIDTH / columns;
  const cellHeight = PANEL_HEIGHT / rows;
  const elements = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const [color, accent] = rng.pick(kit.palette);
      elements.push({
        kind: rng.pick(kit.props),
        x: (col + 0.5) * cellWidth + rng.range(-11, 11),
        y: (row + 0.5) * cellHeight + rng.range(-9, 9),
        // Props grow toward the viewer: small near the horizon, chunky
        // in the foreground, so the frame reads with depth.
        size: 40 + row * 4.6 + rng.range(-5, 7),
        color,
        accent,
        flip: rng.chance(0.5),
        detail: rng.chance(0.16),
      });
    }
  }
  // A second, smaller layer sprinkled between the grid props keeps every
  // gap busy — this is a hidden-object hunt, not a gallery wall.
  for (let i = 0; i < 34; i += 1) {
    const [color, accent] = rng.pick(kit.palette);
    elements.push({
      kind: rng.pick(kit.props),
      x: rng.range(18, PANEL_WIDTH - 18),
      y: rng.range(20, PANEL_HEIGHT - 18),
      size: rng.range(22, 36),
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
  } else if (mutation === 'swap') {
    const choices = [...new Set(kit.props)].filter((kind) => kind !== element.kind);
    twin.kind = rng.pick(choices);
  }
  return twin;
}

export function differenceLabel(element, mutation) {
  const names = {
    recolour: `the ${element.kind} changed colour`,
    vanish: `the ${element.kind} vanished`,
    'extra-stripe': `the ${element.kind} grew a stripe`,
    flip: `the ${element.kind} turned around`,
    grow: `the ${element.kind} grew`,
    swap: `the ${element.kind} became something else`,
    'accent-swap': `the ${element.kind} changed its trim`,
  };
  return names[mutation] || `the ${element.kind} changed`;
}

export function chooseDifferenceElements(elements, count, rng) {
  // Keep differences off the very edge so a found ring never clips the
  // panel frame; the hunt stays fair and the markers read cleanly.
  const inFrame = elements
    .map((element, index) => ({ element, index }))
    .filter(({ element }) =>
      element.x > 48 && element.x < PANEL_WIDTH - 48 &&
      element.y > 48 && element.y < PANEL_HEIGHT - 48);
  const shuffled = rng.shuffle(inFrame);
  const chosen = [];
  for (const minDistance of [118, 92, 64, 0]) {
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
      radius: Math.max(30, element.size * 0.66),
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
