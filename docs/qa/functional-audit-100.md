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

## Phase 2 — dining seats, book study, and bed verification

- All dining SKUs, including retired tables/chairs in existing saves, now require real appropriately oriented seating for seated table actions. Wall-separated chairs do not count; backless seats face the table. Standing eating remains supported, with the standing pose tied to its actual approach.
- Purchased tables resolve deterministically by ID. Dirty dish pickup uses a table approach rather than a chair route, and the server's legacy dishwashing travel budget uses the current layout.
- Home-session packets identify the actual chair separately from the table; cat occupancy, competing seated home sessions and chair move/sale interruptions use that identity.
- Book study and leisure reading no longer route to sold table/sofa/chair coordinates. Replacement reading seats are selected and checked for cat blockage. Non-fitness practice uses a real replacement table when the starter table was sold.
- Existing bed logic was reviewed, not changed: bought double/single beds, sale/move, restart recovery and parallel sleep restrictions.

Evidence: TypeScript passed. Initial six-file scoped test run 26/26 including 8 bed unit checks. After chair binding and reading updates, 28 tests across seven files: 27 passed, one failed on a generic no-chair error message (the preceding network assertions passed). Corrected the error message, reran that exact WebSocket test successfully; final TypeScript and diff check passed. Includes 4 bed network checks. No full regression or mobile visual inspection performed in this phase.

Remaining: legacy ordinary meal sessions do not yet share the new per-chair reservation with home sessions; audit alongside authoritative arrival and completion logic. Verify model contact/visibility in a real browser, including reading and meal poses. No production deployment or real save changes.
