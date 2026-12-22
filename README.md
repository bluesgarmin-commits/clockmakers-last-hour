# The Clockmaker's Last Hour — Escape Room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/bluesgarmin-commits/clockmakers-last-hour/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/bluesgarmin-commits/clockmakers-last-hour/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A complete, original escape-room game in static files under `game/`
(no library, no build step, no network request; a desktop browser
loads it offline, mouse + keyboard + touch).

You are locked in a Victorian clockmaker's workshop at night. One room,
one door, **three locks**:

- ⌨️ **Keypad lock** — a 4-digit code hidden in plain sight: every
  clock in the room stopped at the same minute.
- 🎛️ **Dial lock** — a 3-number combination (0–59 dial) that the
  night-train painting and three book volumes agree on.
- 🗝️ **Brass key lock** — the big key sleeps at the end of a chain:
  rug → small key → desk drawer → screwdriver → wall vent → brass key.

Click glowing hotspots, collect items into the inventory bar, select an
item and click where to use it. The objective line always says what to
do next, the HUD tracks locks opened (n / 3) and time (mm:ss), and the
hint button gives escalating, stage-aware hints. Escape and the door
swings open into the night with your time, hints used and a star rating.

Four languages — English / 日本語 / 한국어 / 繁體中文 — default English.
Sound effects via WebAudio (mute with `M`); digits type the keypad code,
arrow keys turn the dial, `Esc` closes a panel.

## Play locally

Open `game/index.html` in a desktop browser, or serve the folder:

    python3 -m http.server 8000
    # then open http://localhost:8000/game/

Screenshot states: `?shot=room|keypad|dial|win` (mid-game progress,
inventory filled, HUD lit — the four renders in `screenshots/`).

## Entry layout (make.fun best-escape-room-game)

- `game/index.html` — page shell and styles.
- `game/src/room-art.js` — hand-drawn SVG workshop, door and item icons.
- `game/src/puzzles.js` — the three locks' rules and clue chain.
- `game/src/i18n.js` — four-language string table.
- `game/src/main.js` — rendering, input, timer, sound, win flow.
- `screenshots/` — 4 real renders (room / keypad / dial / escape).
- `main.ts` + `vendor/makefun-game.ts` — hand-in program from the kit
  (copies `game/` + `screenshots/` to `/output`, writes `dossier.json`).
- `LICENSE` — MIT.
