# Double Take — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/anggadewa733/double-take-spot-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/anggadewa733/double-take-spot-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Entered in the [make.fun spot-the-difference bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

A complete, original spot-the-difference game that runs in a desktop browser
from its own static files — no build step, no network, no image or audio
assets. Two near-identical pictures sit side by side; a handful of details
have quietly changed in the twin. Ring them all.

![Sunny Market mid-game: three differences ringed in both pictures, four still hiding](screenshots/01-market-midgame.jpg)

## Scenes

| # | Scene | Differences | Par |
|---|-------|-------------|-----|
| 1 | 🧺 Sunny Market | 7 | 1:30 |
| 2 | ⚓ Harbor Dusk | 8 | 1:50 |
| 3 | ☕ Cat Café | 8 | 2:00 |
| 4 | 🎡 Night Festival | 9 | 2:20 |

Every picture is drawn by code on a `<canvas>` — market stalls and a ginger
cat, a lighthouse at dusk, a café full of cats, a ferris wheel under
fireworks. The twin is the same drawing code with a few details flipped, so
the pair always lines up perfectly.

## How to play

- Click or tap a difference in **either** picture. Found ones are ringed with
  a green check in **both** pictures, progress dots fill in, and the counter
  of how many remain ticks down.
- Quick consecutive finds build a streak bonus (+25 each step); a miss costs
  25 points and flashes a red ✖; each level gives 3 hints (−50) that pulse a
  dashed ring around a hiding difference.
- Beat the par time for a time bonus and up to ⭐⭐⭐ per scene; clear all
  four scenes for the trophy screen.
- Keyboard play: arrow keys move the crosshair, `Tab` switches picture,
  `Enter` marks, `H` hint, `R` restart, `1`–`4` pick a scene, `N` next,
  `M` mute. Sound is tiny WebAudio blips, generated live.

## Run it

Open `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts          # http://localhost:8080
```

Hand in / build the dossier (Node 22+):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the whole game, self-contained and offline
- `main.ts` — hand-in program; copies `game/` + `screenshots/` and writes `dossier.json`
- `vendor/makefun-game.ts` — make.fun kit library, copied unchanged
- `screenshots/` — real renders of the game (cover first)
- `serve.ts` — tiny static server for local play-testing

MIT licensed. Original art, names and sounds, drawn and composed in code.
