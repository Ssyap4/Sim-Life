# Build mode 111 — first editor pass

- New separate move/pan modes, touch pointer capture and throttled placement preview, near-top-down and 3D camera modes, zoom buttons.
- Existing furniture starts at its original position; source model hidden while previewing and restored at exit. Reset returns original draft position, not a server undo.
- Optional 10cm grid/wall snapping, exact 10cm directional nudges, current placement reason, final shared validator before submission. Existing special speaker and dog stair constraints retained.
- Browser QA uses actual furniture UI with seeded state and mocked world callbacks; verifies controls, original coordinates, nudge, reset, invalid position, cancellation, move command, server application and acknowledgement. Two 390x844 screenshots inspected.
- TypeScript PASS; 21/21 existing placement/furnishing/network tests PASS. Live 3D gestures, camera restoration, source visibility under batching, concurrent editor conflicts and physical iPhone performance still require integrated verification.
- No catalog expansion, committed-move undo, or production deployment in this pass.
