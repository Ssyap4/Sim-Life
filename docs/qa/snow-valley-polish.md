# Snow Valley independent polish — landscape and chalet

Base: 002424903e7fb163f4139f0da83265757f697a4b (server fixes after Codex delivery).
Production remains 949f804. No production data or deployment changes.

## Visual changes
- Continuous snowfield apron and two actual radial mountain ridges replace the exposed rectangular platform edge. Original Blender ridge is retained as a far backdrop; existing 15 GLBs unchanged.
- 72 distant firs with two low-poly tiers, two instanced batches, no new lights or gameplay collision. Generated scenery bounded to five draw submissions, under 7,000 triangles, no textures. The terrain is decorative beyond the existing navigation floor.
- Softer snowy paths without road markings, solid snow embankment beneath the existing tubing track, no change to sports trajectories.
- Front glazing now has separate panes with the entrance clear; gable and timber bracing follow the roof.
- More detail on existing furniture footprints: reception, hearth, books, kitchen cabinets, cafe counter. Smaller world-space signs; lookout camera aims out toward the valley.
- Cup water uses one 256 px canvas texture with soft ripple pattern, less obvious rings; warm nighttime decorative lantern accents and window tint, no additional dynamic light sources.
- Focused scene-only browser option avoids rerunning the rental or activity scenarios during static art review.

## Evidence
- Local profile tests: snow-valley + snow-landscape, 16 passed, 0 failed.
- TypeScript check successful before final small track/lantern adjustment; final candidate check and browser evidence to be recorded separately.
- New visuals require a fresh cloud capture and human review. No physical iPhone FPS claim.
- Animation/wardrobe and further interaction polish remain separate work.

## Landscape visual acceptance — 46778089748
Cloud build and 13 real Chromium screenshots passed. No reported WebGL errors.
Day overview: 178 calls / 211087 triangles / 287 geometries / 49 textures; night: 178 calls / 204527 triangles / 282 geometries / 49 textures. Earlier Codex overview: 171 calls. All 13 screenshots reviewed. Chalet and continuous snowfield improved; lookout was still aimed too steeply downward, with the mountains outside the picture. Revised camera in the sports polish.

## Sports polish
- Tube follows the derivative of the terrain slope. Seat and leg targets are local to the tube rather than absolute hill elevation. Hand contact targets come from the GLB side handle centers; mount/unmount are separated.
- Visible curved metal runner below each skate, role-specific size, support height corrected against the ice; boots replaced only during the actual glide. Inner hand is selected from relative positions and heading, rather than a fixed wrong side.
- Added real-pose contact diagnostics (blade clearance, tube grip error and paired palm gap), close activity camera for browser QA, and tests for slope, mounting, blade phase and inner hands.
- 17 winter server tests passed locally; full regression not repeated. Typecheck passed prior to final lookout framing. Sports screenshots and contact measurements still require cloud review.

## Sports visual result — 46779325062
Cloud build, four complete sports actions (pair tubing, pair skating, solo tubing for each resident) and five captures passed, no browser errors. Reviewed all five screenshots. Sampled hand-to-tube-grip distances were numerically zero; sampled paired palm target gap numerically zero, supporting skate clearances zero, lifted skate clearances approximately 6.6–6.7 mm. These are sampled rig target measurements, not exhaustive collision or wardrobe tests. The panoramic frame still looked sparse/too close and required another revision.

## Chalet rest and bathroom
- Replaced block fixtures with compact hollow ceramic bath, separate toilet rim/cistern, vanity bowl/tap/mirror, and framed shower with a single 18-segment water effect only while active.
- Shared anchors specify bathtub seat/water/rim, shower floor and head, sofa and toilet seats, and the two serving positions on each furniture surface. Bath seat physically raised; original navigation footprints maintained.
- Separate clothed hot-tub rest pose, not the indoor bathroom animation. Restore the pose after a delivered drink; real partner reference for fireside embrace/kiss/conversation.
- Dedicated fireside side tables and actual tub/cafe serving positions. Ready drinks have hollow cup and handle; ordered desserts use existing food art. Bounded reusable props and hide duplicate static serving while the guest consumes the same order/meal.
- Refined hearth flame and embers; rotated lookout bench backrest to match outward-facing seated pose and revised lookout camera again.
- 19/19 focused tests (snow-valley and snow-rest-art), final TypeScript check and script syntax check passed. A focused rest browser capture is needed before visual acceptance; no full regression or production deployment.

## Chalet rest visual result — 46780815206
Cloud build and 8 rest/hygiene actions passed (fireside, breakfast, tub, hug, shower, bath, wash and toilet), 12 screenshots, no reported browser errors. All reviewed. Bathroom and shared tub are visually improved. The lookout still lacked a readable skyline in the evening shot; revised camera and near northern ridge. Bathroom action frame for the toilet was partially obstructed by HUD, so this is not exhaustive contact validation.

## Snow play, pet paths, and scene exit polish
- Both residents can throw a snowball, alternating in paired play. Prop follows the actual right palm in preparation and interpolates toward the recipient during flight; receiving resident ducks/reacts on the same visual clock. No server reward or timing changes.
- Snowman now includes hat, buttons, twig arms and scarf; a completed model remains visible if the activity is repeated.
- Indoor pet idle destinations alternate on the existing clock, all route-tested. Route construction resolves clear points, verifies each dog walk segment and retries failed routes no more than once per second. Contact reaction uses actual resolved endpoint.
- Restore saved ordinary outfit before detaching winter overlays and clear winter-only pose/clock/goal state. Closer north ridge stays outside navigation; lookout camera now lower.
- Focused tests (winter, landscape and rest art) 22/22 passed. Focused browser suite for snow play, pets, lookout and two return journeys pending. No production deployment or full regression; no physical FPS measurement.

## Final preview and remaining visual QA
- Build of 8a62aaf passed locally and in cloud. Isolated LAN preview started on port 3127, separate new household 100000 RUB, no production changes; old greenhouse preview data preserved. Private media not copied into this test build.
- Cloud 46782045541 completed paired snowballs and captured both throws without browser errors, but the snowman capture requested 23 seconds with an 18-second waiting limit at real-time scale. Corrected the harness timeout to account for action time; remainder-only flag skips already completed snowballs. This failure is not proof of snowman gameplay failure or success.
- Lookout screenshot remained overly pale with ridge crest above framing. Moved viewpoint back and above terrace and increased existing ridge color contrast without adding geometry or lights. Visual result still needs a fresh capture.

## On-device defect fixes after user test
- User reported standing during dog walk/snow play, premature task bar, flickering deck, reversed bed pose and inert pets in chalet.
- Dog activities now retain the arrival gate until Verdell reaches the resolved contact position; main HUD explicitly shows waiting for dog. Dog walk uses a checked continuous path driven by active task time for both owner and dog, starts/ends at station, no independent competing routes. Snow play repeats dog reactions with stronger owner crouch/beckon. Existing authoritative rewards remain unchanged.
- Deck and lookout surfaces raised clear of the base snow plane; bed yaw and anchor corrected against pillow end.
- Chalet pets now alternate reachable destinations and brief bed rests, maintain existing needs-driven routines, receive owner-awareness, and replan a lost route at a bounded interval. Fixed reset of dog mode only for the affected activity.
- 23/23 targeted tests passed, including full path clearance and endpoints. Added browser probes that check actual visible positions, dog proximity at task_active, play reactions, autonomous pet displacement and sleep orientation, not merely task completion.
- Previous remainder cloud run 46782903659 passed; that result predates these fixes. New focused browser evidence still needed. Production not modified.

## User-requested gameplay expansion
- Cafe counter now has its own real pick group, accessible approach, menu signage, barista and server-side authorization for ordering from that position. Existing table delivery/consumption remains, with a clear collect-order button and notice when an order is waiting elsewhere.
- Both walk actions now follow a full outdoor circuit around the chalet and lookout, 78 seconds rather than 36. Verdell shares the owner's active clock only in the dog walk; ordinary walks no longer stop him. Every sampled resident/dog point and segment is clear for both roles. Existing arrival gating remains.
- Tubing run is generated once on the server per rider and carried in the same start/replay presentation sent to all clients. Five variants: smooth, drift, full spin, double spin, spill (15% chance). Actual timed descent 18–30 seconds; spill separates the empty tube and ground-seated rider, with hands released from grips. Results display the fastest rider, both times, and both styles; tie supported. No damage or additional fee. Existing maneuver accuracy is separate from the random race result.
- Replaced unused kitchenette with dedicated PS5 sofa/TV station; reused approved sofa and PS5 model, shared console renderer and controller animation. All six PS5 titles from existing game catalog are included in chalet only, not added to household ownership. Versus and co-op availability follows catalog; one shared screen resource prevents conflicting sessions. Server-generated versus match shared by both roles. TV/sofa have pick targets. The TV displays existing miniature simulated game frames, not actual commercial executables.
- 26/26 focused tests passed (snow-valley, snow-rest-art, snow-landscape) including counter payment, library isolation, modes, clear circuit and five tube styles/finish times. TypeScript and QA script syntax passed. Prior on-device defect cloud run 46786087646 passed both jobs. Fresh focused browser tests added for real counter tap, PS5 solo/pair, tube race and longer walk. New visual evidence pending; physical FPS not measured. No production deployment/full regression.

## Cross-scene visual review after leisure expansion
All three focused Chromium jobs in 46788331467 passed, including a real touch on cafe counter and purchase, solo/pair PS5, race with one spill, and the complete 78-second dog circuit. Reviewed all seven captures; no browser errors. Also reviewed eight pet/bed/deck defect captures and thirteen remainder captures from earlier commits. Earlier screenshots had a correct bed yaw but severe duvet/headboard intersections, near trees obstructed the dog, pair camera had a home-only guard and fixed sports shot lost riders under HUD, and lounge framing clipped the display. The panorama remained washed-out and too close to the ridge.
- Enabled actual snow pair tracking, adjusted sports framing for two moving figures, and added optional walking/solo sports tracking from outside chalet, with manual touch override and reset on exit. PS5 uses wider fixed TV-and-sofa framing; new individual bathroom focus and wider pet frame. This changes presentation only.
- Sleep anchor moved toward actual foot of bed and above blanket/pillows; added head-position QA, rather than only testing yaw.
- Existing ground texture now paints the complete walking circuit. Moved/filter trees out of the verified human/dog corridor and smoothed turn heading. No new draw calls from path.
- Revised existing landscape material and crest shape to make the alpine view more readable without new lights or mesh batches.
- New visual QA probes follow framing at several actual timestamps and head position, not merely task completion. Results pending. 27/27 focused tests passed before the final camera/crest adjustment; verify final build. No production deployment/full regression. No physical iPhone FPS claim.

## Final follow-camera and scenery review
All 3 jobs in run 46789898656 passed. Personally reviewed all 15 captured frames. The bed head-position assertion passed; body and pillow placement visibly improved. PS5 both players and screen fit in the frame. Both riders remained in the frame, and the dog and owner completed the route. Still found foreground fir occlusion in two finish/walk shots and a pale mountain wall in the lookout.
- Moved finish-area and east-side firs away from the view corridors, raised the opt-in moving camera, adjusted the lookout to a lower upward-looking composition, pushed legacy mountain mesh farther back, and baked ridge colors independently of daylight intensity. Still five landscape draw batches, no extra lighting or gameplay changes.
- Landscape test, TypeScript and QA script syntax passed; targeted follow-camera/scenery recapture requested. Earlier 27 focused tests and gameplay checks remain valid for the unchanged server logic. Physical phone FPS and new captures still need confirmation. Production unchanged.
- Optional focus now follows the approach before task start; scene disposal also stops an active UFC highlight.\n
## Final acceptance evidence — 11d1be5
- Final focused cloud run 46790753502: all three jobs passed (visual-race, visual-walk, visual-scenery). Eight actual portrait Chromium captures reviewed: both racers remain visible through the finish; owner and Verdell remain visible along the tested route; mountain view is intentionally simplified/stylized, no further scenery changes planned. All three report.json files contain zero browser errors. Artifacts: 15561042290, 15562355245, 15561479089.
- Final landscape geometry test, TypeScript, build passed. Previous 27/27 winter profile tests and 3/3 visual checks at 0f7fcdd retained as prior evidence; latest code changes were camera/scenery and stopping UFC playback on disposal.
- Additional compatibility checks at 11d1be5: 76/76 passed (storage, consoles-043, resort-070, pet-route-memo-079, social). Includes old save migration, corruption protection, authorization persistence, existing console purchase requirements, resort Nintendo consent and live two-client sessions. No full regression rerun.
- LAN preview confirmed HTTP 200, health ok, testNoCodes true, build marker 11d1be5429fdd2d42f94e78668c48370ca9447bf; production and main remain 949f80401d697465471ca4492794d0761fb04ecb. No changed workflow files in feature diff; no production writes. Private media not installed in preview.
- Candidate ready for owner acceptance, not approved for deployment yet. Physical iPhone 11 FPS and exact device rendering not independently verified. Preserve production gameplay and authorization, verify release package including private media and rollback, and deploy only after explicit approval.
