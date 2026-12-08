# Stage 128 — Friendship and guest activities

Base: 2029d3a34e56f306a31109a286a264d2310fa3f8 (stage 127).
Implementation branch: feat/friends-128.
Reviewed implementation: da1ef81ab3731670d8e41b5cc3c54d671b7c3da0.

## Scope and compatibility
- Eight authored contacts; 88 phone topics, 64 live topics, 57 incoming scenarios, optional followups, state-aware disclosures and group conversations.
- Independent resident friendship levels; daily best event credit (1/2/3); no neglect penalty, no romance changes.
- Retain the eight retired Vityok/Vanya conversation IDs for existing history only. No new fishing/sport or PC topics for these contacts. Legacy badminton state remains readable.
- Seven approved platonic greetings, using existing rigs, shared timeline, route clearance, arrival gate, cancellation and one completion per visit.
- Up to 16 actual activity memories per resident/contact, explicit recall; optional invitations with a two-hour response window, no involuntary travel or purchase.
- Extend existing outings by 30 game minutes, maximum three times, continuous seated leisure and finished refreshments create memories.
- Optional fields in existing saved state; no household reset, no new account or access rules, no production data touched.

## Evidence at da1ef81
- Actions run 48046142276: all five real mobile-browser visual suites passed (Vlad, Alina, contact-phone, guest-visits, guest-outings).
- Visual review of downloaded greeting and outing screenshots: side-frame handshake, friendly embrace, guest return, memory card, extended cafe and park meetings, seated park/bench and swings. Reverse-angle frames were captured after the contact phase and are not evidence of hand contact.
- Seven guest rigs were checked numerically in targeted tests. Mobile screenshot cases used Kuzya and Alisa, not every guest model.
- 37 targeted tests and TypeScript check passed at this commit.
- Physical iPhone/Android FPS is not measured by the cloud browser.
- Full regression and release manifest verification must pass on final candidate before production approval.

No main merge or deployment is authorized by this report.
