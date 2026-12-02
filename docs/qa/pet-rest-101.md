# Pet rest and furniture transitions — 1.0.1 candidate

Base d68b1c0. Production unchanged.
- Optional alternative floor sleep destinations when no usable purchased bed exists. Real navigation, companion/resident and doorway clearance; route travel time included for explicitly chosen destinations. Existing furniture preferences retained.
- Wake-up event after a completed floor/mat sleep if needs permit; no extra reward, distinct species-specific yawn/stretch/shake/groom phrases. Rest status shown as rest rather than play.
- Slow breathing, subtle head changes and reduced tail motion during rest. Verdell's head lowered and forelegs more relaxed. Existing skeletal Simba rest poses retained.
- Optional transfer after completed perch to another currently available, reachable furniture surface. No direct furniture-to-furniture leap: existing dismount and floor navigation precede the next ascent. Existing occupied/sold/moved furniture rules retained.
- 45/45 final focused tests, including actual GLB rest/IK, occupied seats and beds, two-client synchronization, and prior paired play. TypeScript and diff check passed.
- Final 24 real frames in isolated Chromium scene, actual starter sofa/bed and pet rigs. Initial fixture wrongly repositioned furniture at approach coordinates; fixed to keep model-owned positions and rerendered from the visible cushion side. Reviewed final rest, wake, ascent and descent frames. This is not a full home end-to-end render or actual phone FPS measurement.
- Reproduce: Vite loopback port 19102, then node scripts/qa-pet-rest-cdp-local.mjs (CHROME_PATH optional). Output qa-pet-motion-frames/rest.png.
- Remaining: full-scene integration/route review and physical mobile validation. No real household or production changes.
