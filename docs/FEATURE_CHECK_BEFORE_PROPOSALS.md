# Feature audit before proposals (owner rule, 27 Nov 2026)

Before suggesting a new feature, inspect the current checked-out branch, latest handoff, relevant implementation, UI/server entry points and tests, and existing release notes. Do not rely on older chat memories or the roadmap alone. Search aliases, Russian labels and actual command IDs. If a capability exists, do not pitch it as new; explicitly identify an actual missing extension only if useful. If not verified, say so. Check owner decisions and rejected/deferred ideas. Maintain this audit with future releases.

## Already implemented: examples verified on 0.62 preview 279a647

- Family savings: reserve, home improvements, both future studios, holiday; real deposits/withdrawals, category budgets. Rework deferred. src/shared/familyBudget.ts, src/billingUI.ts.
- Holidays, birthdays, anniversary, hobbies, contextual life events: src/shared/familyLife.ts. Hobbies already include reading, cooking, fishing, sports, painting, modeling; do not propose them as new.
- Shared day plans, consent, family evenings, joint activities, memories, journal filters, traditions and firsts: src/shared/weekends.ts, familyMoments.ts, familyJournal.ts, socialLife.ts.
- Personalities, interests, dreams, profile screens, full autonomy and context-dependent topics: src/shared/emotions.ts, familyAutonomy.ts, fullAutonomy.ts, src/phoneUI.ts.
- Personal cooking collections with actual quality, personal catch collections and real study completion: src/shared/personalCollections.ts, src/personalCollectionUI.ts, server/food.ts, server/locations.ts.
- Pet food preferences and personalities already exist: src/shared/petShop.ts, petPersonality.ts, petPreferences.ts.
- Computer favorites already exist: src/computerUI.ts, server/computers.ts. Generic texting activity and career inbox are implemented; they are not actual resident-to-resident messaging.
- Existing home journals are automatic activity/memory records. Search on 0.62 found no manual family message mailbox or authored family-journal note feature. No human recipe favorites/rating system found; pet food preferences and computer favorites are distinct. These are possible gaps, NOT approved tasks.

Main deployment only by explicit owner approval. Deep careers remain deferred. Update this check with future verified systems, do not treat it as an exhaustive list of every feature.

## 0.65 verified additions
- Home beauty: 16 new Alina procedures (5 vanity, 5 body bath, 6 hair), independent hair condition/style, actual props, timed effects and replay, existing wish integration. Do not propose these as new; hair reconstruction career still deferred.
- 10 drinks, 4 baked desserts, 7 snacks, 8 ingredients, grocery/recipe categories, ready drink transport to starter/purchased seating, films/YouTube with prepared portions, partner delivery during active starter desktop work. Current restrictions documented in RELEASE_065.md. No worker sipping animation/self-service or custom laptop delivery. Do not pitch existing content as new.

## 0.66 verified additions
- Personal food tastes: independent editable profiles, read-only partner tastes, recipe and ready food marks, cafe/coffee/picnic/campfire integration, shared cooldown, real consumption wishes, grocery/delivery/TV filters, ingredient suggestions, partner breakfast/serving options. Do not propose these as new. See RELEASE_066.md.
- Owner explicitly rejected laundry, including optional version. Do not reopen.

## 0.67 verified additions (release candidate 02d3d46)
- Twelve additional actual wardrobe sets, owned context assignments home/sleep/outdoor/sport/date, optional automatic outfit switching. No favorite outfits or laundry (explicitly rejected).
- Actual personal resident-to-resident messages with persisted history, read receipts, unread badges, drafts and offline recipient delivery.
- Shared photo album with actual on-demand rendered world snapshots, captions, date/place, author-only deletion and separate bounded JPEG storage.
- These are implemented, tested and deployed in production 0.67. See docs/RELEASE_067.md. Do not present these as new ideas.


## 0.68 verified additions (release 35558d9)
- Named media library: 59 titles, films and series, title/genre search, individual favorites, watch-later and history, shared watch-together, seasons/episodes, persisted interrupted-view bookmarks, shared viewing and meals, original illustrated covers and simulated TV art. Do not propose these as new. Actual studio movies/posters are not included.
- Five interactive two-player games (bowling, air hockey, billiards, home darts, Jenga) with manual input, server-authoritative results, history, rematch and automatic alternatives. Existing venue/home leisure retained. See RELEASE_068.md and PREVIEW_068_MEDIA_GAMES.md. 0.69 not approved.

## 0.69 verified additions (released 0e1ffb7)
- Four manually controlled cat toys with drag and owner contact; dog agility course with four obstacles, trainer cue and optional partner support. Do not propose these as new.
- Painting removed by owner decision; miniature modeling and creativity skill retained. Earlier painting entries above are historical only. Do not restore painting.
- Ten romantic gifts with delivery, consent, handoff and family history; cozy sofa and new lights. No unapproved photo frames, vases or clocks.
- DomStroy 3D store, 94 products, ten home zones, surface/lighting/fixture renovation, free samples and private in-home preview, server-authoritative shared purchase; 20 interchangeable sanitary models preserve actions including Alina care and dog bath. See RELEASE_069.md for scope and known gaps. 0.69 is approved and deployed, overriding earlier approval status.

## 0.70 verified additions (released fc57185)
- Azure Shore premium 3D resort: joint rental, included meals and staff delivery, bar, grill, pool/jacuzzi/lake, cottage facilities, shared Netflix/Nintendo simulation, temporary wet-task outfit, local wishes, weather/night art. Optional two-pet stay with timed care, independent stock and last-guest return.
- Пушистый люкс separate pet grooming salon, nine species-specific services, timed stages, actual tool contacts, stored grooming effect and payment. Do not propose these features as new. Limitations and deferred extensions documented in RELEASE_070.md. 0.70 is approved and deployed; no 0.71 approved.

## Snow Valley candidate on `feat/snow-valley-resort`

- Снежная долина has a separate winter stay with individual and agreed joint travel, optional pets, a chalet and scheduled meals, a café and delivered drinks, an outdoor hot tub, a two-lane tubing run, skating, snow play and a lookout. Contextual winter clothes, local weather, wishes and album photos reuse existing systems. Check the branch and [test evidence](qa/snow-valley-report.md) before proposing any of these as new. Production status is independent of this candidate.

## Stage 144 verified additions (released 2026-12-13, SHA d05d7a0)
- Home pergola relocated to owner-approved visible position near parking; old rear path is a paved garden nook with seasonal planters and a functional bench. Bench has individual anchors, solo/co-op rest, needs accrual, independent exit and conversation.
- Garden swing is a functional two-seat activity with solo/co-op rest, separate approaches and synchronized motion. Greenhouse gate, beds, watering and routes remain clear (2.72 m measured clearance to greenhouse reservation).
- Pergola supports prepared meals and hot/cold drinks from existing household stock with real serving/consumption/accounting; grill meals remain veranda dining. Four-place dining, distinct choices for residents and guests, group serving, tabletop plates/cups and guest visit seating are implemented.
- Bedside phone activity and mattress-anchored pose/IK, awake result and wake stretch. Quiet seated upper-body motion expanded.
- Do not propose these as missing. Stage 144 evidence: workflows 49022061429 and 49022061440, 2260/2261 full regression, 174/174 focused tests, five browser jobs passed. Details in docs/stages/144-home-life.md.

## Explicit current owner constraints (2026-12-13)
- Career/work improvements are not wanted for the next stage; leave careers alone.
- General sound-effect work is rejected/deferred after harsh floor-impact sounds. Do not add generic collision or footstep noise. Only revisit if owner explicitly asks, with subtle contextual Sims-like implementation.
- Next stage should prioritize original, useful extensions to existing implemented systems. Audit before proposing; do not duplicate systems or rush into large implementation before owner selects direction.
