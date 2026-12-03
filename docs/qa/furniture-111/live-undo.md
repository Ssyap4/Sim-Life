# Build mode 111 — live gesture and guarded undo pass

Actual production browser, 390x844, safe graphics, isolated save 100000 RUB and second authenticated client. LIVE_EXIT=0 on the pre-undo build: original wardrobe position (14.94,-7.15), drag to (14.5,-6.6) with unchanged camera, pan mode changes camera without changing item, perspective view, cancel restores camera and save, second edit saves z=-7.05 with unchanged budget. First live fixture was invalid and failed at nudge; corrected to validated snapped fixture. Inspected three final live screenshots; moved camera framing upward and hid ordinary notification overlays during editing.
Added per-placement optional layoutVersion (legacy saves accepted) and expected-position guard to current UI moves. Stale and replayed moves rejected including move away and back. Last acknowledged move is kept in the current client session, shown in installed tab; undo opens previous-position preview and requires confirmation and current placement checks. Not persistent across reload, not a multi-step stack. Old commands without expected remain accepted for compatibility.
TypeScript PASS; 22/22 targeted tests PASS; UI component browser QA including preview, commit, undo and acknowledgement PASS (mock world callbacks, real server apply function). Inspected undo screenshots. Live 3D test preceded undo implementation; integrated live undo and physical iPhone FPS still unverified. No production changes.

## Current retest — 2026-12-03

- TypeScript check: PASS.
- Furniture regression: 83/83 PASS (including placement, room access, co-op use, pet furniture and Verdell stairs).
- Full catalogue audit: 105/105 SKUs placement-validated; 393 action checks; 0 failures.
- Fresh 390×844 browser UI suite: PASS — build controls, invalid placement guard, committed-move undo history and preview, room filter/picker, room sets and atomic set delivery. No browser runtime exceptions.
- Integrated live 3D smoke: NOT PASSED. The headless browser remained on the initial “Открываем ваш мир…” boot cover and did not expose the entry button within the test's 60-second wait. No Runtime.exceptionThrown was observed. This does not establish a furniture regression, but the live scene and integrated undo must be retested after a fresh production build with a longer boot allowance and network diagnostics.
- Production main remains unchanged. Do not merge until the live 3D smoke and integrated room-picker/undo test complete successfully.

## Final combined live test
Fresh production build PASS. 390x844 CDP client, isolated 100000 RUB save, second authenticated client. Direct selection, drag, pan, perspective, exact camera restoration, cancellation, confirmed move and undo PASS. No socket closures or browser errors; LIVE_EXIT=0. Camera damping is flushed before restoring the saved pose. Physical iPhone FPS not measured.
