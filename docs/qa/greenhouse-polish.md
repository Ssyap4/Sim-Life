# Greenhouse polish — first independent pass

Base: f3b4c5fb5f038686aefb647cade195a9ebdad961.
Production/main remain at the previously approved release, 51e636e.

- Read the original report and inspected actual screenshots of the greenhouse, crops, watering, shop, and mobile overview.
- Batch the 24 glass planes into five independent camera-cutaway groups; force one pass for double-sided transparent glazing. No changes to the pane transforms, opacity or shared geometry. Shop front glass also batched.
- Put watering and harvest controls above the bed list. Show growth percentages, progress bars, remaining ripe units, actionable disabled labels and exact batch counts.
- Adjust fertilizer packs to 120/160 RUB per eight applications; the retail value of the bonus alone now exceeds its cost for every supported crop (using the existing grocery unit prices). Bonuses remain 25/35 percent. No other prices or growth timers changed.
- Refine crop silhouettes (upright onion/garlic leaves and fuller foliage), add fittings/controller samples to the existing equipment counter and a walkable welcome runner. Correct the fertilizer display name (no soil products).
- No new dynamic lights, locations, collision changes or save fields.

Checks: TypeScript passed; 15/15 focused garden tests passed after glazing, UI and economic changes; after subsequent art-only refinements TypeScript and the two polish tests passed again.
Physical-device FPS and post-polish visual comparison are pending. Original screenshots in greenhouse/screenshots depict the base commit, not this pass.

## Motion contact pass

- Water now follows a small reusable 15-instance stream mesh from the actual nozzle to the bed soil, instead of ending in midair.
- The seed packet stays in the left hand while the right hand plants.
- The central vine and first fruit face the aisle; the picking target is the actual fruit position. The basket is held in front of the hip and the picking hand returns to its real rim.
- Tested the shipped GLB rigs for both characters, both watering tools, all eight beds and both fruit crops, tool cleanup and finite transforms. No changes to task timing, navmesh or game economy in this pass.
- Reproducible browser scenario: scripts/qa-greenhouse-polish.mjs (one synthetic household, eight captures). Physical FPS still requires a phone.

## Decor and route pass

The motion browser scenario at 098319e succeeded (Actions run 46757154905, eight real captures). Inspected the captures and metrics. The overall greenhouse interior frame used 149 draw calls; shop overview 43, equipment close-up 30. These are whole-scene measurements, not comparable FPS measurements or an isolated greenhouse delta.

- Smaller side-mounted greenhouse plaque, hidden in close action views; eight numbered aisle-facing bed markers in the existing timber batch.
- Low central sample display in the garden shop with seed packets, seedlings and drip fittings. No new purchase stations, prices, lights or game-state fields.
- Shared display dimensions drive rendering and collision. Every ordered pair of old shop approaches, entrance and meeting points is reachable for both residents; no home navigation changes.
- TypeScript and 16/16 focused garden tests passed. A decor-only capture mode skips unchanged task animations.
