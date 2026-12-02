# Functional audit 1.0 — phase 1: furniture/device context

Base: 5008bac (approved 1.0). Production and real saves are outside this worktree.

## Confirmed defects and fixes
- Purchased sofas exposed TV actions regardless of room, position and rotation. A shared physical-TV predicate now gates menus, direct commands, shared activities, replacement seat selection and automatic choices.
- TV courses and ordinary playback formerly chose the first purchased sofa; now select a reachable compatible seat.
- A purchased sofa no longer blocks console play simply because the starter sofa was sold. Solo and paired console presentations use the actual compatible sofa; the client starts its controller animation.
- Purchased desk actions are available only on the actual replacement desktop host; the existing laptop host remains independently accessible. Internal workstation geometry can still be resolved without granting permission to use a computer.
- Purchased furniture TV/PC actions reserve the common screen/computer resource rather than an unrelated per-furniture resource.

## Evidence
- TypeScript check passed after the final code changes.
- A focused 34-test run passed before the final resource/host-menu change (furniture functionality, catalog, context, workstations, personalities, consoles, shared activities).
- Final focused four-test run passed: two autonomy tests and both live console scenarios (starter and replacement sofas). The replacement test explicitly rejects a wrong-room sofa, reserves TV across purchased sofa vs console, and verifies solo/pair console packets target the correct furniture.
- Three context tests reproduce room/direction, two-sofa pair selection, and multiple desk host cases.

## Remaining acceptance
This is phase 1, not the completed full functional audit. No browser captures or physical iPhone FPS measurements yet. The initial viewing geometry assumes the current fixed home television and central room; no full 3D occlusion solver. Further audit: furniture contact and layout changes, routes/timers, dining/chairs, joint actions, autonomy, stores, venues, careers/economy, persistence. No release approval, no deployment.
