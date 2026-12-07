# THE BATIK THIEF — A Dye-House Mystery

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/wellinprojxk-blip/batik-thief-point-and-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/wellinprojxk-blip/batik-thief-point-and-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete point-and-click mystery set in a batik dye house in Kampung
Pelangi, built for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## How to play

Someone stole the festival pattern — and Ibu Ratna's best canting — before
sundown. Find the pattern in five steps:

1. **Talk** to Ibu Ratna — the pattern is gone and the chest is locked.
2. **Look** at the pattern book — a torn page hides a small brass key.
3. **Use** the brass key on the pattern chest — a torn piece and a note inside.
4. **Use** the canting on the indigo cloth — redraw the missing motif in wax.
5. **Talk** to Ibu Ratna again — she recognises the thief's mark.

Hover a glowing hotspot to hear its story. Click **Look / Talk / Use**, or use
arrow keys + Enter. Kembang the cat guards the vat and has seen everything.

## Play locally

```sh
node serve.ts --port 8080
# then open http://localhost:8080
```

## Layout

- `game/` — the playable game (static files, no network)
  - `index.html`, `style.css`
  - `src/main.js` — boot + state machine
  - `src/scene.js` — draws the dye house
  - `src/dialogue.js` — Ibu Ratna's five state lines
  - `src/inventory.js` — the satchel (Canting + Indigo Cloth)
  - `src/input.js` — mouse + keyboard
  - `src/shots.js` — seeded screenshot states
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes
  `dossier.json` (runs twice byte-identical)
- `screenshots/` — 1-cover, 2-play, 3-puzzle, 4-end
- `vendor/makefun-game.ts` — the kit's dossier builder, unchanged
