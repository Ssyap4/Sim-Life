# SimOurHome 1.0 release candidate

Owner decision, 30 Nov 2026: feature freeze, no 0.83–0.99 roadmap. Brief broad review of existing pets, co-op, household actions, flagship careers, notices and mobile UI, then release 1.0. Fix only evidenced defects; no new systems or optimization campaign. Production remains 0.82 pending explicit final approval. Preserve real saves and authorization. No heavy local QA.

Candidate derives directly from a20e4ee (approved 0.82 plus documentation). The first candidate changes version metadata and adds a cloud release gate, not gameplay. The gate runs full regression once for the major release, release-bundle unit checks, and existing browser scenarios across the selected systems. Historical browser fixtures may need updates if intentional behavior changed; investigate failures before deciding. Inspect actual captures for visual claims. Do not equate browser emulation with physical device testing.

Before deploy: all required jobs green, exact package digest and manifest verified, private media staged locally, no active players, local backup, preserve real state/access/trust, existing signed APK unchanged, confirm health and watchdog. Owner approval required before deployment and tag. Physical-phone acceptance and independent backup/boot recovery remain unverified unless separately evidenced.
