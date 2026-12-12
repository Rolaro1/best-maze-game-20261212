# Bloomtrail

[![Make the best maze game](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)
[![Rank](https://make.fun/badge/best-maze-game-20261212-1200/Rolaro1/best-maze-game-20261212/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)
[![Reward](https://make.fun/badge/best-maze-game-20261212-1200/Rolaro1/best-maze-game-20261212/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)

Guide a white rabbit through three floating hedge gardens. The red gate is always open. Pick up golden sunblooms to cut your own shortcuts.

![Daisy Bend with the first sunbloom collected and the trail map partly filled](screenshots/1-trail.jpg)

## Play offline

Download and extract the repository, then open **game/index.html** in desktop Chrome. No build, server, account, or internet connection is needed. Everything in the game is drawn locally, including the sprites and lettering. Web Audio synthesizes the sounds after your first input.

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Hop | Arrow keys or WASD | Click down a straight path |
| Burrow | Space, then a direction | Click Burrow, then a nearby + |
| Cancel burrow | Space or Esc | Click Cancel |
| Choose a garden | G | Click the garden name |
| Pause or resume | Esc | Pause, then Resume |
| Replay | R | Restart or Play again |
| Sound | M | Speaker |
| Instructions | ? | How to play |

The first hop starts the clock. A straight run stops at a wall. A wrong turn costs steps and time on the way back. Your trail is orange, and the map also reveals the cells beside it. You can finish without exploring every cell.

Every flower buys one hop through an adjoining hedge. That passage stays open for this run. A flower just off the trail may save a long walk around a bend.

| Garden | Grid | Ordinary shortest route | Sunblooms |
| --- | --- | --- | --- |
| Daisy Bend | 14 × 9 | 47 steps | 3 |
| Rose Hollow | 17 × 11 | 72 steps | 3 |
| Iris Isle | 20 × 13 | 103 steps | 2 |

The gardens are repeatable. For an S, keep steps plus 0.24 per elapsed second at or below the ordinary shortest route. A and B allow 132% and 175% respectively. Any longer route earns C. All finishes let you advance.

## Build the competition dossier

Use Node.js 22.18 or later. From the repository root, choose a fresh output directory.

**PowerShell**

    $env:MAKEFUN_OUTPUT_DIR = Join-Path $env:TEMP "bloomtrail-out"
    node main.ts

**macOS or Linux**

    MAKEFUN_OUTPUT_DIR=../bloomtrail-out node main.ts

The entry point copies game/ and screenshots/ and calls the unchanged make.fun kit under vendor/ to produce dossier.json. Without the environment variable, it writes to /output.

## Source

- game/hedges.js grows and measures the mazes. game/expedition.js tracks movement, permanent passages, visibility, time and grades.
- game/pixel-art.js and game/landscape.js draw the island, borders, rabbit and pickups. game/trail-map.js renders the survey.
- game/play.js handles input, dialogs and animation. game/chimes.js synthesizes each cue.
- screenshots/ contains four direct 1280 × 800 Chrome captures from offline play.

Released under the MIT license. The bundled make.fun library retains its original copyright.
