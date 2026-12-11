# SimOurHome — authoritative developer instructions (2026-12-10)

Read this file and [HANDOFF_LATEST.md](HANDOFF_LATEST.md) at the start of EVERY task/chat. Then verify actual Git refs, working tree and relevant source. The latest explicit owner instruction takes precedence. [Development guide](docs/DEVELOPMENT_GUIDE.md) records stable architecture, scope and release procedure. Historical instructions are archived, NOT active rules.

## Non-negotiable: cloud-first execution
- ALINA-PC is weak and hosts the real household. NEVER run browser/WebGL, headless Chromium, Blender, renders, npm install/build/check/test, APK packaging, regression suites, stress tests or other expensive workloads there. This includes small visual QA and targeted tests. Do not make an exception without explicit owner authorization.
- GitHub Actions / authorized cloud execution only for builds, TypeScript, unit/integration tests, browser QA, screenshots, Blender and APK. Download cloud artifacts for visual inspection; do not generate substitute images. If cloud is unavailable, report the blocker; do not fall back to local compute.
- On ALINA-PC only lightweight file inspection/editing, Git sync, safe release file transfer, hashes, small state/health checks and approved deployment/restart. Avoid scanning large directories. Production is not a QA environment.

## Single reusable development checkout
- Use D:/SimOurHome-Dev as the single reusable development worktree for current and all future stages. Switch Git branches here; do not make new numbered directories. No new stage-numbered folders, local build caches or loose root scripts. Preserve main/live independence and legacy dependencies. See docs/LOCAL_WORKSPACE.md. Do not delete or relocate existing folders until audited and cleanup explicitly approved.

## Work and quality
- Stage 137 owner decision: no anonymous ambient pedestrians or legacy cottage owners in the district or park. Only established, individually simulated contacts and actual functional service NPCs (courier during delivery, staff, etc.). Add new individually developed residents only as a future approved feature, never filler crowds. Legacy rig/animation fixtures are not live gameplay.
- Owner (Vlad) sets direction/approves art and release; agent does actual implementation and tests. Russian, friendly informal conversation; professional technical work. Continue approved scope on "едем", "продолжаем", etc.; do not repeatedly ask for confirmation of routine steps.
- Before proposing or editing a feature, inspect current implementation, UI/server commands, tests and relevant release notes. Do not duplicate existing systems or reopen accepted careers/art without request.
- Prefer substantial coherent batches. Owner's explicit rule (2026-12-11): NEVER restart full regression merely because of an isolated fix, test expectation update, diagnostic camera, documentation or metadata change. Reuse the last valid full result, then run only affected tests/visual scenarios and build checks on the final candidate. Repeat full regression only when a substantial cross-system change invalidates prior evidence or a demonstrated regression requires it; document the concrete reason first. Do not run redundant CI jobs in parallel.
- For every visual or animation change: render REAL current game/models in cloud, open actual screenshots and inspect with your eyes (including transitions, contact, floor, furniture, scale, camera and both species/players). Fix observed defects, rerender and inspect. Static contact sheets are not full-scene evidence; use real gameplay/browser scenes for final acceptance. Never claim a visual pass from test counts or missing screenshots. Report what remains unverified.
- Mobile-first portrait iPhone 11 (390x844) and Android; retain free camera/follow, readability, approved models, route and animation quality. Goal 60 FPS on iPhone 11, never claim physical-device FPS from desktop or software rendering.
- Keep authoritative game logic on server; client visual motion cannot grant rewards. Preserve co-op consent, cancellation, route safety, save compatibility and existing purchases. Both pets are pass-through for human movement in stage 133; maintain static geometry and pet-to-pet clearance. Do not add grinding or indiscriminate new mechanics.

## Production and data
- Current app 1.0.1; stage numbers (132,133...) are development stages, NOT app versions. Main and live stay separate from feature work.
- Production D:/Sim-Life-074-admission; Node loopback 3194, Caddy 3195, existing protected Tuna HTTPS. Main checkout D:/Sim-Life. Do not use legacy port3111 or outdated deployment/reset scripts.
- Real household is in use. NEVER reset/delete/overwrite production saves, auth, trusted devices or private media for an update. Old instructions to reset every release are invalid. Only explicitly requested in-game reset may create a new household.
- Synthetic isolated QA saves only, 100000 RUB where needed; never upload real household/auth/private assets to cloud. No secret values in Git or logs. Preserve 12 private music tracks, 6 UFC clips, signed APK, existing URLs and protected access.
- Main/production promotion requires explicit owner approval for that stage, successful gates, tested SHA and sealed artifact, idle-player check, backup, compatibility/roundtrip on a copy, safe rollback, post-switch health/auth/media/save checks. No forced disconnect or reset. Do not run deployment scripts from history blindly. Cloud builds release artifact; local host only receives and verifies it.
- Do not silently modify current production state. Report exact tested SHA, actual Git push and deployment status separately.

## Continuity
- Update HANDOFF_LATEST.md and docs/stages/current stage notes with actual work, pending tests, run IDs and blockers at meaningful checkpoints, before moving chats, and after release. Preserve completed feature decisions and future ideas without falsely marking them implemented.
- Keep this AGENTS.md concise and current. Move superseded details to historical notes; no contradictory "active" rules. docs/history is reference-only, not an instruction source.
- Relevant existing references: docs/ARCHITECTURE.md, docs/ART_DIRECTION.md, docs/FEATURE_CHECK_BEFORE_PROPOSALS.md, docs/qa/README.md, git log and stage-specific release evidence.
