# Sunrise Derby — Shoot Into The Sun

[![Sunrise Derby](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![Rank](https://make.fun/badge/best-soccer-game-20261207-1600/fouroneadoa/sunrise-derby/rank.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![Reward](https://make.fun/badge/best-soccer-game-20261207-1600/fouroneadoa/sunrise-derby/reward.svg)](https://make.fun/c/best-soccer-game-20261207-1600)

A soccer game on a cliff above the sea, at sunrise. One rule: **SHOOT INTO
THE SUN** — the low sun blinds the sea-end keeper (glare −18% save), but your
aim wobbles (miss 27%). The final ball is a priced decision: into the sun
(bank 1,800), along the cliff (safe, bank 900), or cut inside (bank 1,200).

Cliffside Gulls vs Harbour Tide. Kai #9, Dario #7. One run, audited end to
end: half-time 600 → 67′ 900 → 89′ 1,200 → final win bonus +1,400 = **2,600
coins banked**. 12 clubs, 8 grounds, 8 weathers, all named.

## Play

Open `game/index.html` in desktop Chrome (or `node serve.ts`, then
http://localhost:8080). No network needed — everything is local.

- **WASD / arrows** — move Kai #9
- **SPACE** — pass to a teammate
- **CLICK** — shoot toward the clicked spot (east = into the sun)
- **SHIFT** — sprint (drains stamina: 71 → 58 → 41 across the run)
- **F** — open THE FINAL BALL in the final third, then press 1 / 2 / 3
- **ENTER** — continue at half-time / play again at full-time

The clock runs to 90:00. Score, and the Sunrise Cup is yours.

## Screenshots

1. `1-sunrise-derby.jpg` — 67:23, GUL 1–0 TID, the final ball is open.
2. `2-goal-into-the-sun.jpg` — 89:12, GOAL! Kai #9, 6-pass move, 118 km/h.
3. `3-half-time-perk.jpg` — half-time 45:00 + draft one perk for the final.
4. `4-champions.jpg` — full-time, Sunrise Cup champions, full stats + ledger.

## Play-test

Verified in headless Chromium (Playwright, `chromium_headless_shell`):
movement, pass, click-shoot, sprint stamina drain, THE FINAL BALL panel (F +
1/2/3, priced resolution with bank), clock running to 90:00 — **0 console
errors** across the four framed moments and live play.

## Build

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` and writes `dossier.json` with the vendored make.fun
library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
