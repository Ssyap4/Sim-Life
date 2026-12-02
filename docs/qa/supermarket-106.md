# Supermarket 106 — polish
- Base: a2456fa. Isolated branch feat/supermarket-106; main and live saves unchanged.
- Twelve departments, staffed and self-service checkout, one cashier and two shoppers. Shared authoritative stock/money transaction unchanged.
- Basket and trolley visuals are local, not replicated. Trolley selects an unobstructed forward or side position; fallback to hand basket in narrow areas. Extra clearance against fixtures and visible people.
- Actual goods types, four payment stages, physical scanner and terminal. Static decoration and batched geometry; no extra lights.
- In-store UI: department navigation, checkout shortcuts, search, favorite and missing favorite-recipe ingredient filters, total and projected balance, overspend prevention. Avoid unnecessary rebuilds on clock-only updates.
- QA: TypeScript pass; 23 targeted tests pass (location-network, market, market-106, remaining-detail, residentCollision, shop-detail); after final shared-geometry disposal guard and occupied trolley test, 7/7 market-106 tests pass. Browser QA: portrait 390x844 mock-world UI flow (search, add, department navigation, trolley toggle, checkout and receipt cleanup); four scene and six trolley/payment frames re-rendered and visually inspected. UI harness is not a full live multiplayer browser test.
- Remaining admission: full regression (314 test files), production build and physical iPhone 11/Android performance, cross-device trolley presentation. No release authorization yet.
