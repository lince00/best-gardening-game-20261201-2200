# Kebun Empat Musim

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/lince00/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/lince00/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An original gardening game for the [make.fun "Make the best gardening game" bounty](https://make.fun/c/best-gardening-game-20261201-2200).

Plant, water and harvest across four seasons in 40 days. Five crops grow at
different speeds in each season — strawberries love Spring, tomatoes and
sunflowers love Summer, pumpkins rule Autumn, carrots endure Winter. Rain
waters for free, pests must be chased off, and a wilting crop dies if it stays
dry. Reach 500 coins before day 40 to win the harvest.

- **Controls:** Q/W/E switch tools (trowel / watering can / basket), 1–5 pick a
  seed, click a bed to plant, water or harvest, N next day, B buy a seed,
  P pause, M mute, R restart. Mouse or keyboard.
- **HUD:** coins and the 500-coin target up top, a four-season calendar with a
  dot for every day, the seed shop and water tank on the left, the harvest
  inventory along the bottom.
- **Depth:** growth needs a watered bed every day, season multipliers per crop,
  wilting and death from drought, pests that eat progress, rain days, and a
  buy-low / sell-high seed economy.
- **Offline:** plain static files under `game/`, no library, no network request,
  no sound files (all effects are synthesized WebAudio).

## Play it

Serve `game/` with any static server and open `index.html` in a desktop
browser, e.g. `python3 -m http.server` from `game/`.

## Layout

- `game/index.html` — the page, canvas + HUD is drawn in-canvas.
- `game/src/config.js` — tuning, crops, seasons, layout.
- `game/src/random.js` — seeded RNG for reproducible days and screenshots.
- `game/src/input.js` — keyboard and mouse (tap-proof key presses).
- `game/src/audio.js` — synthesized WebAudio effects.
- `game/src/garden.js` — state and rules: plant, water, grow, pests, rain, sell.
- `game/src/render.js` — all canvas drawing: beds, crops per stage, can, calendar.
- `game/src/shots.js` — deterministic staged scenes for the screenshots.
- `game/src/main.js` — game loop, click hit-testing, keyboard.
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes the dossier.
