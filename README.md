[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Sidik9991/makefun-point-click-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Sidik9991/makefun-point-click-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Last Light of Marrowick — a point and click game

An entry for [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) on [make.fun](https://make.fun).

Storm night at the lighthouse keeper's cottage. The great lamp is dark, and Keeper Bram's daughter Mara is sailing home through the storm. Unlock the sea-chest, show Bram his daughter's letter so he remembers, then oil the brass lantern, fit a fresh wick, and strike the light — oil, wick, flame, in that order — before the tenth bell.

- **Play:** click the glowing hotspots (brass lantern, sea-chest, Keeper Bram, storm window, shelf) or use the keyboard — Tab cycles hotspots, Enter uses one, 1–5 jump to a hotspot, I switches the held item, M mutes, R restarts. Bram remembers what you did: his lines change after every step of the chain.
- **Run:** `node serve.ts`, then open http://localhost:8080 — static files only, no network request, no build step.
- **Shots:** `screenshots/` holds 4 real renders of the game's own code (`?shot=start|play|npc|end&seed=1` stages each one deterministically).
- **Sound:** all synthesized with WebAudio (clicks, unlock chime, pouring, the lighting whoosh, rain) — no audio files.
