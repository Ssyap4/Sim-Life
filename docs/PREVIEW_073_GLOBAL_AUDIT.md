# 0.73 whole-game audit — checkpoint 1

Approved scope: comprehensive verification and evidence-driven fixes before Android APK / iPhone PWA work. Base: af696848fb24b1e0333092a4696d680a7e7752e0 (v0.72.0).
No production changes, no gameplay reset, no heavy local QA. Keep the 0.72 version metadata for the baseline until functional changes are justified.

First cloud pass:
- Full server test suite (248 test files at baseline), including existing 2–100 day transactional simulations.
- Full furniture lifecycle catalog audit, previously not rerun as a whole after the 0.71 fixture corrections.
- Independent Chromium mobile scenarios: startup, co-op reconnect, resource cycle, location survey, both flagship careers, salon business, resort, notices.
- Failures and screenshots require inspection; successful simulated browser runs do not establish physical-device FPS.
- Subsequent pass: investigate failures, distinguish stale fixtures from gameplay faults, add cross-system regression tests, then verify fixes. No new gameplay features without evidence/scope.
## Checkpoint 2 — baseline evidence and regression fixtures
Run 46209778502: full suite 1291 tests, 1288 pass, 2 fail, 1 intentional skip. Catalog 105/105, 392 action checks. Co-op reconnect passed. Resource cycle passed, warmed home 196 geometries/94 textures/65 programs/318 calls across repeated returns (not physical FPS). Two failures: yard lawn sample (18,10) now lies inside the intentional Mini Cooper paving rectangle; move lawn sample outside and assert both parking centers plus old sample are paved. Automatic alternative bed test picked starter: original 0.18 timing and live random cat routine can confound reservation check; exact cause not proven. Preserve the alternate-bed assertion and strengthen the fixture with a fixed sleeping cat, longer reservation, same-socket ordering and confirmed autonomy mode before clock starts. Repeat the test three times in CI, then rerun full suite. No runtime edits yet.