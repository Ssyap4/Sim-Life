# Stage 133 — Verdell and Simba
Development stage, app 1.0.1. Owner approved development, not release.

## Published implementation checkpoints
- 613c8d4: Verdell passes humans in both directions; existing static geometry and pet-to-pet separation; dog dig/rear stretch, cat chin rub/rear stretch.
- 3a5b4c0: shared rest, dog nose lick/front stretch, cat paw inspect/tail check, grounded dog and cat floor rest.
- a4982e9: paired invitation, species gestures, trail chase with either leader, clear routes, paired cancellation/reward handling.
- ddb5358: Simba lawn sleep/rest/play/roll and indoor roll; weather, free space and save checks; outdoor daytime roaming.
- 5a9fd74: Verdell side/belly sleep variants, floor roll/support, stretches, welcome gestures for both.
- 8404dd3: ownership-aware toy choice, lawn mouse/spring points, prop contact fixes (ball pivot, continuous spring), bounded route selection and guest clearance. Prior targeted 66/66 passed. Previous isolated visual contact sheets inspected during development, not proof of full-game contact.

## Resort block (previously uncommitted)
- src/game/ResortPetLeisure133.ts, World.ts, shared/seaLife.ts: bounded retries, arrival pauses, gestures, sea/resort ground rest, preserve manual care priority.
- Earlier typecheck/build and existing 62 resort tests passed on local machine before owner correction. Do NOT repeat locally. New pet-resort-133 tests and full-scene captures require cloud verification.
- scripts/qa-pet-live-133.mjs initially attempted local browser; no usable captures obtained. Replace/adjust for cloud-only runner and inspect artifacts.
- Current pending: real home with guests and actual environment, resort full scenes (sea/azure/snow), check ground contact/tail and pet-to-pet overlap, park/lake behavior and remaining route/attachment gaps; measure cloud resource counters, not physical FPS. Full regression only at release gate.
- No changes to production, authorization or real save. Keep approved pet appearance and rigs. Do not add unrelated gameplay.
