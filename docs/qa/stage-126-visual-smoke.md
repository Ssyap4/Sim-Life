# Stage 126 — wardrobe fit and travel visual smoke

Candidate only; production and real household untouched.
The eight stage-126 looks reuse approved garment topology and skin weights. The palette and shape generators are additive and idempotent, executed in that order. Seventeen new garment parts have shape adjustments (9 Vlad, 8 Alina), including all eight pairs of footwear. No face, skeleton, bind pose or historical clothing edits.

Travel: destination-specific coastal scenery, near shoreline, protective roadside rails, winter pine snow layers, weather-dependent foliage. Decorative only; trip timing and gameplay unchanged. Cached scene switches coast/winter visibility; ordinary paths and transport remain unchanged.

Targeted local checks: TypeScript passed; 17/17 wardrobe and ride tests passed after garment edits, 6/6 focused tests after coastal adjustments, 4/4 after final snow layers. No full regression.
A small isolated browser fixture produced four genuine WebGL frames (390x844) on a separate local Vite port. Images reviewed: coast and winter scenes, Vlad urbanGraphite standing, Alina lavenderCity sitting. Road scene rerun after final snow changes: 53 and 59 render calls respectively. These are isolated samples, not physical phone FPS measurements, all-pose QA, or a full live gameplay test.
GitHub Actions has not reported new runs for the candidate branch; cause unconfirmed. Full wardrobe/transport visual coverage remains pending. No heavy Blender or full WebGL audit on Alina-PC. The local smoke script is optional, not part of production startup.
