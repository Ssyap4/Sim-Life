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
