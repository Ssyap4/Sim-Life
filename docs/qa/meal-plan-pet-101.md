# Food and pet life 1.0.1 candidate — focused QA

Base: e834b23. Production not changed.

## Planner
- Shared authoritative plan; real skills, holidays, fresh fish, completion, pantry, cart and already paid deliveries.
- No greenhouse ownership required; forecast is separate from real stock.
- Mobile UI: real component mounted inside a test phone shell, using the game's styles and synthetic data (100000 RUB, cooking 3/8). No WebGL world or production save.
- Local Chromium CDP: 320x568, 390x844, 430x932; top/middle/bottom/cart screenshots; checks for locked recipe, greenhouse visibility, horizontal overflow, decrement/increment, cart fill and unchanged budget. All three passed. Visual inspection found wrapping tabs and vertical steppers; fixed and rerendered.
- Reproduce: start Vite on loopback port 19100, then node scripts/qa-meal-plan-cdp-local.mjs with CHROME_PATH if needed. Output qa-meal-plan-frames. The fixture is a component harness, not a full end-to-end live game.
- Prior focused food/network tests: 25 passed.

## Pets
- New server-owned contextual events: Simba watches an actual active home cook, Verdell approaches an available owner and invites play.
- Existing observe/dogInvite animations reused; safe route, owner distance and presence, cooldown, urgent needs and reservations enforced.
- First cat test exposed too small an exploration radius around the stove; verified reachable geometry and widened the bounded search. 15/15 focused tests passed on rerun, including 6 new context tests and existing pet preferences/manual toy regression.
- TypeScript passed. Full 3D visual acceptance of pet motion and full game mobile/browser integration remain pending; no physical FPS claims.
