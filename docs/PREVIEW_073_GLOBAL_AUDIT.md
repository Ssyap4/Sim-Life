# 0.73 whole-game audit — checkpoint 1

Approved scope: comprehensive verification and evidence-driven fixes before Android APK / iPhone PWA work. Base: af696848fb24b1e0333092a4696d680a7e7752e0 (v0.72.0).
No production changes, no gameplay reset, no heavy local QA. Keep the 0.72 version metadata for the baseline until functional changes are justified.

First cloud pass:
- Full server test suite (248 test files at baseline), including existing 2–100 day transactional simulations.
- Full furniture lifecycle catalog audit, previously not rerun as a whole after the 0.71 fixture corrections.
- Independent Chromium mobile scenarios: startup, co-op reconnect, resource cycle, location survey, both flagship careers, salon business, resort, notices.
- Failures and screenshots require inspection; successful simulated browser runs do not establish physical-device FPS.
- Subsequent pass: investigate failures, distinguish stale fixtures from gameplay faults, add cross-system regression tests, then verify fixes. No new gameplay features without evidence/scope.