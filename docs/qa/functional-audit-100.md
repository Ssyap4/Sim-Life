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

## Phase 3 — ordinary meals and verified kitchen routes

- Confirmed the production server already requires solo and pair arrival acknowledgements; Simba is not a resident collision obstacle (unchanged).
- Ordinary meals and takeout use the same server-owned home session routes and chair reservation as seated drinks/rest. Completion evaluates the selected tabletop; chair removal interrupts the action. The existing standing-eating and outdoor grill behavior is retained.
- Corrected the grill meal evaluation when the indoor dining table has been sold.
- Kitchen serving, leftovers and washing dishes use a shared exact-stop route planner. It resolves the installed tabletop or legitimate counter fallback, checks access to all stops, and rejects blocked targets rather than snapping to an arbitrary nearby point. Table layout changes or newly inaccessible kitchen stops cancel the legacy errand. Existing safe walking recovery remains unchanged.
- TypeScript checks passed. First focused regression: 29/29. Two newly added meal/grill tests: 2/2 (including real two-player WebSocket reservation, incorrect/stale/duplicate arrival acknowledgements, cancellation, exact portion and dish counts). Final kitchen/dish/leftovers regression: 19/19, including production solo arrival barrier and exact-stop geometry test. These runs overlap; not a full regression.
- Remaining: manual mobile browser verification of actual meal and kitchen animations, broader action-route audit (especially non-kitchen legacy tasks and joint actions), physical-device performance. The food stock model still uses a shared household tabletop rather than per-table inventories. The protocol is a client arrival acknowledgement, not independent authoritative proof of every rendered step. No production deployment or real save change.

## Phase 4 — shared media seating and autonomy

- Movie/YouTube invitations now require a compatible two-person sofa both when offered and accepted. Pending invitations are rechecked if the seating changes.
- Replacement-sofa media sessions use the existing pair route planner to select the same physically compatible sofa with separate seats and approaches, rather than independently choosing the first sofa.
- Single-seat sofas cannot be shared across separate TV/rest sessions with different resource keys. Existing two-person sofa seating remains usable by different residents, with a pose-distance conflict check.
- Autonomy no longer proposes seated purchased-table actions without a reachable correctly oriented chair. Reading suggestions use the shared furniture source check.
- Solo arrival timeout now uses a solo-specific message.
- TypeScript passed; focused regression 42/43 initially. The failed new fixture placed the wide sofa outside the viewing cone; corrected fixture placement without relaxing production geometry. Both focused shared-media/seat-conflict tests then passed (2/2). No full regression.
- Remaining: manual mobile browser verification of both residents, wider autonomy/legacy idle and non-media shared-action audit. No production deployment or real save change.

## Phase 5 — background autonomy and furniture identity

- Background TV/PC leisure now carries the exact selected installed furniture ID in the server route packet, including replay to a newly authenticated second client. The client no longer guesses the nearest furniture. Existing starter fixture behavior is retained.
- Background selection avoids bought furniture in use by home sessions. After validated manual/home-session resource or seat acquisition, conflicting idle routines are released. Layout moves/sales interrupt a routine tied to the exact furniture ID. Resource comparisons consistently use the existing TV/desktop/pet keys, excluding null.
- Urgent physical needs in active autonomy modes interrupt background leisure before the next idle decision. Legacy OFF mode remains intentional (occasional leisure and emergency rescue); no new needs thresholds or spending behavior.
- TypeScript and diff check passed. Six initial focused tests passed; final nine-test run passed including both-player conversation, OFF-mode compatibility, needs-mode food, urgent toilet priority, replacement route identity, manual desktop priority, replay and sale cancellation.
- Scope: no full regression or rendered mobile verification. Background activities still use the existing estimated-travel timing, not a new arrival protocol. This phase did not modify pet care, pet collision, or routine design; those need their own review. No production deployment or real save change.

## Phase 6 — pet availability and care conflicts

- Home background leisure checks the same pet availability predicate in both legacy and full autonomy modes, including away pets, critical needs and existing routines.
- Ordinary care validates an accessible approach before applying effects. Pet actions cannot interrupt eating/toilet routines or ongoing training; supplying food remains separate from direct animal care.
- Loading feeders and filling bowls no longer mark the pet as occupied for routine cancellation in the clock loop. Existing separate stock and portion accounting remains intact.
- Another resident cannot redirect a cat owned by an active manual toy session through ordinary care or route commands. The current owner retains control. Interrupted/invalid routine rewards are further guarded by completion and route destination checks.
- TypeScript passed. Initial five-file pet regression 23/23, new regressions 3/3, additional six-file bath/bed/toys/furniture/occupancy run 26/26, final four-file regression after ownership change 23/23. Runs overlap, not full regression.
- Remaining: rendered mobile inspection of owner/pet contact, walk and resort interactions; pet autonomous route timing and feeder concurrency beyond covered tests. No changes to Simba resident collision, pet models, or actual household data. No production deployment.

## Phase 7 — shops, venues and approach timing

- Production-style solo-arrival mode retains the world walking route in all locations, not just the home/district/garden/winter subset. Subsequent movement can sample an interrupted route rather than begin from the saved endpoint.
- Selected physical station transactions (market payment, cafe seating/order/pickup, pet/electronics/clothing purchases, lake equipment/camp transactions, resort meat and snow orders) reject premature requests while a tracked walk has not yet reached its estimated endpoint. Existing non-strict legacy test behavior is retained. This is a timing guard, not independent proof of rendered arrival.
- Park leash uses the existing general pet-away predicate, including grooming and resort visits. Taking Verdell on foot or by car now shares the existing care-conflict guard.
- Evidence: initial 2/2 new regressions; focused nine-file run 71/71 covering market, cafe, shop purchases, park agility, SPA, summer resort, shared sessions and routes. Final targeted run after dog travel guard 3/3; TypeScript and diff check passed. Runs overlap.
- Remaining: lake/winter/venue and other services broader audit, client-side mobile verification including interaction timing, full regression. Legacy direct checkout protocol retained; no redesign of economy or delivery. No production deployment or real household change.

## Phase 8 — remaining venues and shared pet resources

- Winter dog walks and all pet-station activities now reserve the same Verdell resource; group care also suppresses conflicting autonomous Simba care while running. This intentionally serializes winter group pet activities with individual dog activities without changing the existing animations or rewards.
- Lake dog games use the common Verdell resource. Immediate lake treat requests cannot interrupt a running game or use the saved destination of a dog walker who has not reached the campfire yet; the existing strict-mode estimated arrival guard also applies to the requesting resident.
- PLAY ARENA network regression now runs with production-style paired arrival enabled: no debit or relationship memory while one player has not confirmed arrival, one debit on completion, decline and cancellation remain free.
- Evidence: initial focused scenarios 2/2; six-file venue regression 70/70 (lake, snow valley, arena, fitness, barber, grooming); medical/venue finish regression 13/13; new lake two-client regression 1/1 after final arrival guard. TypeScript and diff check passed. Runs overlap, no full regression.
- Remaining: rendered mobile verification, complete route/paired-action acceptance, career/economy audit. Lake treat arrival is estimated, not an independent visual acknowledgment from the dog. No release approval, production deployment, or real household change.

## Phase 9 — careers, salon booking identity, and household economy

- Rented-room salon cancellation now validates the client, appointment time and transaction sequence whenever supplied by a modern client. Legacy requests with all three fields absent remain compatible.
- Salon timed sessions retain the selected booking identity (client, appointment, service/program, phase and agreed decision) from validated start through arrival and completion. Expiration or calendar handoff cannot accidentally apply an old wash/care/finish task to a different customer.
- Existing server-owned wage, project expense, product sales, studio ledger, salon supply/payroll/marketing and education rules were reviewed and exercised without changing prices, skill gates or progression.
- New cancellation/expiry regressions passed, including live WebSocket arrival after the old appointment expires. Initial expiry test exceeded the simulated clock's per-tick cap; corrected the test clock increments, not production behavior.
- Main twelve-file career/economy run 127/128: sole failure was a 30-day integrated household test expecting uninterrupted manual petting during essential pet care, contrary to phase 6. Updated the scenario to assert that only eat/toilet conflicts defer care; no protection weakened. Exact failing test then passed: 30 game days, 26 salon visits, 8 project stages, 12 reloads before final checkpoint, income 162517, expenses 80101, final cash 182416, 45 completed petting interactions and 15 appropriately deferred, zero critical pet satiety ticks. Note that figures are from the test household, not actual player saves.
- Further eight-file generated-client, education and career variety run 34/34. Final TypeScript and diff check passed. Runs overlap, no whole-project regression or rendered mobile review yet.
- Remaining: full save/restart/reconnect and visual acceptance, complete route/paired-action acceptance. No production deployment or real household change.

## Phase 10 — save safety, recovery, restart and reconnect

- Missing primary household with a generation fence, previous-write backup, unfinished write, or checkpoint evidence now fails closed on load and save, rather than silently creating a new legacy family. Explicit offline recovery accepts a missing primary only with a validated backup/checkpoint and the existing generation fence; records a missing-primary audit marker. Corrupt originals are still quarantined; no automatic recovery or rollback.
- The previous primary's metadata is tracked across successful load/save. If unexpectedly replaced or edited, validate it before backup rotation. A damaged or wrong-generation primary cannot overwrite the known-good backup. Normal saves do not repeat full disk-state validation; the existing single-writer assumption remains.
- Historical deletion-as-reset regression replaced with fail-closed missing-file recovery and explicit archived reset; current intentional reset protocol and credentials unchanged. New tests cover backup-only, checkpoint-only and current-generation recovery, including rejecting older-generation backups.
- Evidence: initial storage/recovery/checkpoint/reset tests 16/16; restart, admission, bed/shift persistence, shared clock and network tests 27/27; final storage/network regression after external-damage guard 22/22; TypeScript and diff check passed. Runs overlap.
- Remaining: full cloud regression and actual rendered browser/mobile acceptance of cumulative fixes, including routes, furniture poses, and paired actions. Physical iPhone FPS not measured. No production deployment, real save access/reset, or credential changes.

## Phase 11 — cloud regression and rendered acceptance (partial)

- Release workflow run 46814811346, game code d6e244747992203e51d0716b9187b3ea1988a8c0: 1540 server tests, 1539 passed, 0 failed, 1 skipped. Seven of eight browser matrix jobs passed (everyday coffee delivery, notices, mobile HUD, home leisure, reconnect/coop, pets, salon). The release artifact job was skipped because of the separate catalog and studio browser failures.
- Studio browser failure was a timeout locating the studio button within the collapsed current car menu. Failure screenshot and current source show the "Работа и бизнес" accordion. Updated the QA scenario to open that section (a0b72a1). This fix changes only QA, not gameplay; re-run still required.
- The initial 95/105 catalog result reflected outdated assertions for TV actions on unrelated sofas and desktop actions on notebook desks. Revised the audit to assert denial/hidden action when inappropriate and to additionally prove a valid TV-facing placement for each sofa and a real laptop route for notebook desks. Final local catalog audit 105/105, 393 action checks, TypeScript pass (71d32b7). No gameplay checks relaxed.
- Added isolated two-rendered-client replacement-sofa/table/kitchen browser scenario (4346056), including wrong-room TV denial, actual rest, shared media on the same correctly oriented sofa, replacement-table meal and subsequent dishes. Syntax check passed; not yet executed in cloud.
- Downloaded and inspected 16 actual captured frames from cloud artifacts (salon 15573605756, pets 15572731792, everyday 15572851169, home leisure 15573671494, reconnect 15573436677, studio failure 15572787960). No major visual breakdown in those sampled successful cases. Static samples do not certify every animation or route.
- Two targeted follow-up cloud dispatches were blocked in the current session; do not mark them passed or launch another full regression for QA-only changes. Follow-up focused workflow target qa-dev-studio-072.mjs (artifact dir simourhome-072-dev-studio) and qa-functional-furniture-100.mjs (artifact dir simourhome-functional-furniture-100) on fix/functional-audit-100. Production code remains exactly d6e2447 in the audit branch; subsequent changes are QA only. Main and production remain 5008bacd21ff840467cf3ec102051e4fa2fc1c4b.
- Overall acceptance remains incomplete. No deployment, no real save changes, no physical iPhone FPS measurement. Explicit release approval is still required.

## Final focused browser acceptance — PASS

- Isolated temporary QA branch qa/functional-final-100, commit 85e5a1c5c5409bf3a9fc9f3f417c33621651f379, differs from candidate d5f1b76800909191e2e3b51112c4c3b346a7f0a9 only by a temporary workflow. Run 46818393989, job 143245671814, conclusion success. Artifact 15573699419. Both scenario exit statuses 0 (furniture 217772 ms, studio 151964 ms). Build succeeded. No repeat full regression.
- Reviewed all 31 captured screenshots (5 furniture, 26 studio). Wrong-room sofa rest, shared YouTube on the correctly oriented replacement sofa, both distinct visible seat anchors, replacement-table meal and subsequent dishes at the sink passed. Furniture report errors=[]; all five central image checks passed, body position and navigation endpoint assertions passed. The studio report confirms travel, work, early exit preservation, team assignments, equipment upgrades, custom product creation and return home. The forced close-up hair QA view is extremely close, not representative of normal gameplay framing; a few edges are visible in normal inspection views. This is sampled visual acceptance, not proof of all possible animations.
- Temporary PR #69 closed without merge. No permanent workflow changes; no production deployment or real save change. All planned audit gates now passed across the cumulative test runs, with one intentional server test skip; physical iPhone 11 FPS remains unmeasured. Existing build/dependency warnings remain (chunk size, Node/action deprecation). Owner approval required before release. Tested gameplay remains d6e2447; later changes are QA/docs only.
