# Household stimuli and autonomous toy variety — 1.0.1 candidate

Base 370e9c7. Production unchanged.
- Pets investigate real handed-over deliveries at the exact shared parcel station, and actual carried bags if present at home. Verdell can observe an owner's active approach to the gate or either car. No invented stimulus, no money or inventory modification. Optional events use bounded routes, keep destinations clear of the main doorway, residents and the other pet, cancel when the stimulus disappears. Car transfer is excluded from the available-owner window.
- New context events parcelLook, bagLook, seeOff reuse multiple actual rig gestures and pauses. The carried bag window is conditional on existing carrier state; some trips already clear bags at arrival, which is deliberately unchanged.
- Autonomous toy dwell increased from 12 to 18–25 game minutes; varied second play phrase, quiet third phrase, smooth release/resume. Manual cat toy motions and ownership remain unchanged.
- Eight focused household tests, including actual target detection, canceled rewards, untouched money and pantry, doorway clearance and toy phrase variation. A test import typo and inferred string type were corrected. Final expanded regression 43/43, TypeScript and diff check passed.
- Real isolated Chromium visual QA: 24 final frames, using PetActor, actual Simba GLB, existing parcel models from homeExtensions, real rope and purchased mouse. Both actual server-selected parcel routes reach their destinations. Reviewed before/after smoothing. Simple floor and contact ellipse are QA-only. Bag and exit events checked programmatically, not yet in full game visual scenarios.
- Reproduce with Vite loopback port 19102 and node scripts/qa-pet-household-cdp-local.mjs (CHROME_PATH optional). Output qa-pet-motion-frames/household.png.
- Remaining: full-scene visual checks in house and physical iPhone/Android FPS. No production deployment or real household change.
