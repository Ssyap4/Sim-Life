# Pet shop 109 final close-up QA

- Production build and TypeScript: passed.
- Real browser purchase using an isolated temporary save and a second authenticated WebSocket client: passed.
- Opening a shelf, adding one pack, approaching checkout and confirming: 100000 -> 99610 RUB, exactly ten branded refills.
- All three receipt phases sampled inside the actual render loop (not a mock animation): card at 0.400s, receipt at 1.605s, box at 2.611s. The appropriate prop is visible in each phase, and the actor is in reach activity.
- After completion, all props hidden, reach activity cleared, further approach to cat dry food shelf succeeded.
- Visually inspected all close-up images. Box is clear; small card and paper receipt are partially occluded by the hand from the tested side camera. Target-vs-palm distance at sampled card/receipt/box frames was 0.234/0.104/0.041 m; this is a visual approximation, not precise physical contact.
- The previous external capture test missed the receipt phase because the remote computer stalled. Revised capture is opt-in under cameraQA and saves the real rendered frame at each phase; ordinary camera behavior is unchanged.
- No physical iPhone 11 performance measurement and no fresh full regression in this final pass. Main and production saves were not modified.
