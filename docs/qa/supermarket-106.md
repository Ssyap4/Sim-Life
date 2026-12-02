# Supermarket 106 — polish
- Base: a2456fa. Isolated branch feat/supermarket-106; main and live saves unchanged.
- Twelve departments, staffed and self-service checkout, one cashier and two shoppers. Shared authoritative stock/money transaction unchanged.
- Basket and trolley visuals are local, not replicated. Trolley selects an unobstructed forward or side position; fallback to hand basket in narrow areas. Extra clearance against fixtures and visible people.
- Actual goods types, four payment stages, physical scanner and terminal. Static decoration and batched geometry; no extra lights.
- In-store UI: department navigation, checkout shortcuts, search, favorite and missing favorite-recipe ingredient filters, total and projected balance, overspend prevention. Avoid unnecessary rebuilds on clock-only updates.
- QA: TypeScript pass; 23 targeted tests pass (location-network, market, market-106, remaining-detail, residentCollision, shop-detail); after final shared-geometry disposal guard and occupied trolley test, 7/7 market-106 tests pass. Browser QA: portrait 390x844 mock-world UI flow (search, add, department navigation, trolley toggle, checkout and receipt cleanup); four scene and six trolley/payment frames re-rendered and visually inspected. UI harness is not a full live multiplayer browser test.
- Remaining admission: full regression (314 test files), production build and physical iPhone 11/Android performance, cross-device trolley presentation. No release authorization yet.

## Production acceptance — follow-up
- Production build and precompression passed; release-bundle tests 6/6.
- Production CDP test with isolated 100000 RUB household, real server and second WebSocket client: milk purchase at self checkout, balance 99905, milk stock 1, bag 1; second client confirmed identical balance and stock; no browser JS exception. Test exited 0.
- Reviewed all three production captures. Dairy and checkout UI fit portrait 390x844. Paid frame showed a disconnected/reconnecting status; economic synchronization passed but uninterrupted browser connectivity is NOT verified. Do not treat this as physical-device FPS evidence.
- Full suite started once. Initial autonomy table/office failures and asynchronous timeout notices for work-coffee and low-energy cooking were retested separately: 2/2 + 2/2 passed. No autonomy behavior changes or timeout inflation made. Root cause not conclusively established; concurrent load is a possible contributor.
- Full regression final result not yet available at this checkpoint. No merge or deployment.
