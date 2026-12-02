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
