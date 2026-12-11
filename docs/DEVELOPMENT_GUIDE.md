# SimOurHome development guide

Private non-public cooperative 3D life simulator for Vlad and Alina, with Verdell (black Pomeranian, Куборь) and Simba (orange tabby). Mobile browser first (iPhone 11 Safari, Android Chrome), signed private Android APK and iPhone web/PWA route. Cozy stylized art with realistic mechanics. Authoritative Node/TypeScript server, WebSocket sync, Three.js/Vite renderer, Blender/GLB assets. No public release or monetization assumed.

## Implemented systems — inspect source before extending
- Household home/yard, cooking and grocery economy, shared budget and bills, needs, autonomy, wishes/rewards, skills, personal hobbies, electronics and media, fitness/SPA, garden/greenhouse, cleaning and pet care.
- Vlad programming/game/software career to own studio; Alina hair reconstruction to own studio; both careers expanded already. Secondary work and side jobs. Do not propose as missing.
- Friends/family: Kuzya, Yura, Vityok, Vanya, Alisa, Alina's mother, Ksyusha, Sonya (see src/shared/closeContacts125.ts). Friends are friends, no flirting with Alina; up to two home guests unless a future approved change. Existing contacts, calls/messages, visits and group venues.
- Home district, supermarkets/shops, cafe, petshop, entertainment arena, pub, park, Lake camping, Azure resort, Snow Valley, Sea Breeze, career/health venues. Stage 132 introduced personal vehicles/parking, ambient town traffic, four-person bowling, team pool, UNO, Jenga, company cup and reactions. See Git history/source, not a promise that every old idea shipped.
- Pet systems: needs, species-specific motion, toys and preferences, grooming/vet, bed/furniture, walking, training, care, household events and guest interactions. Stage 133 extends these, see stages/133-pet-life.md.

## Design rules
- Stage 137: no anonymous background walkers in the district or park; only the eight actual contacts and functional service NPCs. Future additional residents must have individual identities, homes, routines and interactions, subject to owner approval. Do not revive the legacy crowd planner for gameplay.
- Preserve approved faces, body proportions, pet rigs, wardrobe and existing behavior unless owner requests changes. No glasses on named NPCs unless changed explicitly. Real contact/IK, no mesh penetrations as a goal; verify actual frames.
- Avoid grind; needs, rewards, purchases, inventory and career progression must follow real game actions and cancellation rules. Russian ruble economy appropriate to Moscow region; do not arbitrarily rebalance existing prices.
- Mobile-first, preserve performance and readability. Separate location scenes, release previous GPU resources; share authoritative state, not rendered scenes. Future houses for friends are deferred, do not simulate all interiors at once.
- Current owner decisions (Dec 10): pets first; family-history expansion deferred, careers already extended, future friends' residential interiors and visits planned but not yet approved for implementation.

## Workflow and release
AGENTS.md is authoritative. GitHub Actions for ALL computation/QA. Reuse successful full regression evidence after local fixes; verify only affected subsystems. Repeat the full suite only for a documented substantive risk or invalidated evidence, never by habit (owner 2026-12-11). Exact test SHA and evidence, no invented screenshots. Feature branches; current stage, then owner approval. Cloud-build public artifact; local lightweight verify/stage private assets; preserve state, credentials, authorization, music, UFC and APK. No production reset. Test with synthetic saves. Verify exact live SHA and routes after approved deploy. See docs/HOME_HOST_074.md and actual current scripts; old port3111/reset directions are obsolete. No private media or live saves in CI. No assumed physical phone FPS.

## History and evidence
- Git commits/tags and existing docs/RELEASE_*.md, docs/PREVIEW_*.md, docs/qa/ and source are the complete retained development record.
- Historical full instructions: history/AGENTS-through-legacy-1.0.md; historical handoffs: history/HANDOFF-through-073.md and history/NEXT_CHAT_HANDOFF-legacy.md. These are archival, especially reset/hosting/career directions; never follow them over current policy.
- Stage 132 release SHA f38becd, full regression run 48595672349 and visual matrix 48595672364 successful; actual captures inspected; production verified and saves preserved. Physical iPhone 11 FPS not measured.
- Current stage and blockers always in ../HANDOFF_LATEST.md. Update it at every meaningful checkpoint and keep history intact.
