# Stage 133 — Verdell and Simba
Development stage, app 1.0.1. Owner approved development, not release.

## Published implementation checkpoints
- 613c8d4: Verdell passes humans in both directions; existing static geometry and pet-to-pet separation; dog dig/rear stretch, cat chin rub/rear stretch.
- 3a5b4c0: shared rest, dog nose lick/front stretch, cat paw inspect/tail check, grounded dog and cat floor rest.
- a4982e9: paired invitation, species gestures, trail chase with either leader, clear routes, paired cancellation/reward handling.
- ddb5358: Simba lawn sleep/rest/play/roll and indoor roll; weather, free space and save checks; outdoor daytime roaming.
- 5a9fd74: Verdell side/belly sleep variants, floor roll/support, stretches, welcome gestures for both.
- 8404dd3: ownership-aware toy choice, lawn mouse/spring points, prop contact fixes (ball pivot, continuous spring), bounded route selection and guest clearance. Prior targeted 66/66 passed. Previous isolated visual contact sheets inspected during development, not proof of full-game contact.

## Resort block and cloud QA (published cc51836)
- src/game/ResortPetLeisure133.ts, World.ts, shared/seaLife.ts: bounded retries, arrival pauses, gestures, sea/resort ground rest, preserve manual care priority.
- Earlier typecheck/build and existing 62 resort tests passed on local machine before owner correction. Do NOT repeat locally. New pet-resort-133 tests and full-scene captures are included in cloud workflow qa-pet-133.yml, run 48612128136 at cc51836 failed TypeScript (unused SNOW_PETS import); no visuals produced. Test extended to check winter routes at 2c44b7e. Replacement run 48612495040 in progress, not yet accepted.
- scripts/qa-pet-live-133.mjs initially attempted local browser; no usable captures obtained. Replaced by cloud-only Playwright script; home, sea, resort and snow jobs run independently on GitHub Actions. Inspect actual artifacts before declaring visual success.
- Current pending: real home with guests and actual environment, resort full scenes (sea/azure/snow), check ground contact/tail and pet-to-pet overlap, park/lake behavior and remaining route/attachment gaps; measure cloud resource counters, not physical FPS. Full regression only at release gate.
- No changes to production, authorization or real save. Keep approved pet appearance and rigs. Do not add unrelated gameplay.

## Cloud visual review after workspace cleanup
- Run 48612495040 at 2c44b7e: 5/5 jobs successful, focused log 118/118. Downloaded all four screenshot ZIPs in the assistant cloud environment and visually examined all 28 real gameplay captures (7 per place). Not an art acceptance: beach umbrella/table hid pets; snow bed blocked Simba; Azure Simba was partly overlapping the pet bed. Home toys and Azure dog rest visible. Home guest presence in synthetic state is not a complete guest/pet movement test.
- Commit 00c2dec: remote inspection now tests visible opaque geometry in both ray directions and tries alternate/raised angles only at inspection selection; moves selected sea and Azure leisure stops away from furnishings. QA waits until each pet settles before selecting inspection and stores visibility telemetry. Added resort clearance test. Actual rerender required before marking resolved.
- Cloud run 48618236506 at 00c2dec: focused 118/118 passed. Four visual jobs still running at checkpoint. Inspect the new artifacts. Physical iPhone FPS unmeasured; park/lake and full release regression pending. Production remains f38becd.
- Reusable worktree D:/SimOurHome-Dev; no local compute. All downloaded visual review artifacts were inspected in assistant cloud, not ALINA-PC.

## Second visual review and outdoor leisure
- 48618236506 (00c2dec): focused 118/118 success; home, sea, resort succeeded, snow failed explicit face visibility. Downloaded and opened 28 actual screenshots in assistant cloud. Sea both visible; resort Simba clear but dog hidden by jacuzzi edge; snow cat behind human bed. Home cat partially obscured by sofa. Do not mark visual gate passed.
- 3b203fbe: reframe remote inspected pet only after arriving at a changed stop, with manual touch/wheel/height override; higher rest angles, resort dog rest moved from jacuzzi edge, snow cat idle point moved off bowl. Park/lake stationary-owner gestures require clear .67m envelope and <=2.2m owner gap, preserve existing manual fetch/roll/agility/sleep; failed lake sleep/beg route retries at most once per second. No new rewards or save changes.
- Cloud run 48620333723 includes six real scene jobs and focused lake/inspection tests. Await verified results and inspect screenshots; no physical FPS or full release regression yet. All work in D:/SimOurHome-Dev, no local compute; production f38becd.

## Third visual review
- 48620333723 at 3b203fbe: 145/145 focused; four location jobs green, park timeout on pet visibility (boot intentionally clears non-lake dogWalker), lake timeout on settled (null routine). Opened 29 real frames across four full sheets plus lake overview. Snow view improved; home cat partly obscured by sofa; resort dog visible from high angle in dark scene. Not final acceptance.
- ffbebab9: use actual leash command after park login, explicit wander for externally guided dog and after timed outdoor activities, actual gesture assertion and failure screenshots; include current home furnishings in pet inspection ray selection. No changes to server boot policy or saved state. Cloud run 48622441820 queued; verify exact candidate, all screenshots, and full regression before promotion.

## Fourth cloud review and release gate
- 48622441820 at ffbebab9: focused plus home/sea/resort/snow/lake success, park failed before dog visibility. Downloaded all six visual artifacts and opened 34 actual captures. Lake scentCheck and dogFrontStretch confirmed by actual telemetry; park fixture must be at station to issue dog_leash. Home cat camera still partly obscured by sofa. Night sea/resort too dark for reliable fine contact inspection.
- 73fefc4e uses the validated park station approach and actual leash response, elevated home cat toy camera and daylight resort fixture clocks. Added full existing mom guest-care UI session to visual workflow and separate full release regression workflow. Both workflows started at 73fefc4e (48623585320 and 48623585602); focused 145/145 successful; visual/guest/full regression not yet complete at checkpoint. Main/live remain f38becd; physical device performance unmeasured. No local builds/tests/rendering.

## Final tested candidate — 73fefc4e
- Cloud 48623585320: 8/8 jobs green; focused 145/145, actual home/park/lake/sea/resort/snow and mother guest care. All seven artifact ZIPs downloaded and all 50 screenshots opened in assistant cloud (38 location frames + 12 guest frames). No page errors in location metrics. Park scentCheck and lake outdoor gesture confirmed; home cat toy view no longer obscured by sofa. Mom pet/brush hand contact and treat visually checked. High camera angles in sea/resort and partial obstruction of the guest call-wave shot remain cosmetic limitations; static samples cannot establish every transition or contact. No blocking defect observed in final sampled scenes.
- Full regression 48623585602 on same exact SHA: 2090 tests, 2089 passed, 1 skipped (private soundtrack intentionally absent from public checkout), zero failed; 6 separate checks passed; production build succeeded.
- Candidate ready for owner release approval, not deployed. Physical iPhone 11 FPS not measured. Main/live f38becd. Before promotion use cloud-built sealed artifact, lightweight host verification of private assets, state/access preservation and idle-player safety checks. Documentation-only commits after candidate do not change game code. No local compute.

## Approved deployment — completed 2026-12-10
- Owner explicitly approved transfer. Gameplay acceptance SHA 73fefc4e7242ba86c833ce202d7258dcc3cb84ff. Published and installed SHA 52f6d513bb7baa0a3b3bdca41cc9b60cc7998f0e differs only by documentation and release packaging workflow.
- Cloud packaging 48629637106 succeeded, artifact 16445699505, 210 manifest files verified. Public ZIP SHA-256 f644458b36cefeefe2ba0f9b202e19cda6c35187b82c768da34cd86a0e816f43. No private media or household uploaded to cloud.
- Local lightweight release preflight: no active connections, old/new loader on separate copies produced identical normalized household, new save roundtrip passed, real save unchanged. No local build/test suite/browser.
- Deployment completed with STATE_AND_ACCESS_UNCHANGED=True, verified 12 audio tracks, 6 videos, 1 signed APK. Public / and entry assets HTTP 200, protected /health and sample private media/APK HTTP 401. Watchdog resumed, live source/build and local/remote main all 52f6d513.
- Rollback D:/SimOurHome-LocalHost/admission-074/rollback-f38becd-before-52f6d513-20261210-223554. Never overwrite live state or automatically downgrade after new writes.
- Full regression and visual acceptance above remain the release evidence. No physical iPhone FPS measurement or post-deploy real household gameplay session. Stage 133 complete; future scope awaits owner direction. Latest handoff recorded on feature branch as a docs-only descendant, main/live remain sealed deployed SHA.
