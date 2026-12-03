# Health 110 mobile UI and network QA

- Service cards expose actual price, duration, game effect and denial reason. Unavailable options are grouped; no false 0 RUB medicine. Confirmation requires current budget and still-valid service.
- Phone has separate tabs for current character, Verdell and Simba; preserves selected booking slot if still offered and open medical history on refresh. Uses the same calendar format as phone header.
- Chrome 390x844 captured six screens and all were visually inspected. Repeated after calendar and refresh fixes. The QA harness uses actual UI components with seeded state and mocked send callback, not the full game browser.
- Two authenticated real WebSocket clients on an isolated server: Vlad completes clinicExam, Alina cancels vetExam without charge/record, then completes it; duplicate rejected. 100000 -> 98500 -> 97300 RUB. Both snapshots match; restart preserves records and balance.
- First network fixture omitted valid car ownership; corrected test seed. Initial browser port was occupied; repeated on a free port successfully.
- TypeScript PASS; 24/24 health/motion/network tests PASS; mobile UI PASS. Full live browser examination choreography, final production build and physical iPhone 11 FPS still unverified. No production changes.
