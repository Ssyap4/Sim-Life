# Pet shared play and phased routines — 1.0.1 candidate

Base b3840b7. Production unchanged.
- Server-owned shared outdoor play, starts from two nearby settled roaming pets with adequate needs, no reservations, safe weather and cooldown. Real distinct three-leg ground routes; both species' actual movement speeds sampled to reject overlaps and nearby residents. After arrival and brief play, a second checked reverse route and another play/rest phase. If reverse route is no longer safe, the first completed game can finish without forcing movement.
- Both event schedules saved through existing PetRoutine event support. A manual command, lost partner, urgent needs or departure cancels the paired event; no partial or duplicate happiness reward. No purchased items needed.
- Context event phrases mix several actual gestures and quiet gaps instead of looping one pose. Two additional skeletal gestures: dogPlayTap, catPlayPaw. Quiet rest uses a reachable clear spot and restores modest energy only on completion.
- First isolated render revealed too much stationary time and final facing calculated from the partner's old position; changed to two movement rounds and final goal-based facing. Final 18 frames generated in Chromium on actual PetActor models (Simba GLB), using authoritative routes from startPetPair/settlePetPair. All 18 reviewed; sampled client arrival and distance assertions passed. Simple floor and contact ellipse are QA-only. Not a full house scene or physical phone FPS test.
- Final focused test run 40/40, 0 failures, TypeScript passed. Includes 9 new tests for two rounds, autonomous start, save, atomic rewards, cancellation, cooldown, gesture variety, and quiet rest.
- Reproduce: Vite loopback port 19102, then node scripts/qa-pet-pair-cdp-local.mjs (CHROME_PATH optional). Output qa-pet-motion-frames/pair.png.
- Remaining: full-scene visual and actual-device validation, reactions to further household events. No production deployment or real household change.
