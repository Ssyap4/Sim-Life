# Local workspace hygiene — 2026-12-10

Owner wants a single always-current development checkout, not a new disk folder for every stage.

## Active policy
- Reuse the current development worktree D:/Sim-Life-Pets-133 for subsequent work, switching or advancing Git branches rather than creating stage-numbered worktrees. After a safe audited migration, use the permanent name D:/SimOurHome-Dev. Do not rename during active release/QA or before verifying references.
- Main checkout D:/Sim-Life and protected production D:/Sim-Life-074-admission remain independent until legacy hosting dependencies are audited. Do not switch production or main checkout to an unapproved feature branch.
- All build outputs, browser captures, automated tests and heavy tooling run in GitHub/cloud. Do not accumulate local node_modules, dist copies or browser profiles per stage. Git history, tags and cloud artifacts replace disposable local clones.
- Use one controlled local infrastructure/staging area, keep private media and backups protected. Never create a new top-level temporary folder or loose stage script when an existing designated directory suffices.

## Read-only inventory, verified 2026-12-10
- D:/ root: 232 related directories and 153 related files (names beginning Sim-Life, SimOurHome, SimLifeMusic, sim-, deploy-simlife).
- 133 registered Git worktrees: 125 directly under D:/, 8 nested.
- Free space 44.3 GiB; individual sizes not measured, to avoid heavy recursive scans.
- Current development branch feat/pet-life-133, clean at df8c217 before this documentation change.
- Protected main and live source at f38becd.
- Active listeners: production 3194, Caddy 3195, separate legacy Node listener 3111. Scheduled task SimOurHome-LocalServer is running and uses startup-074/legacy-server-hidden-081.vbs, which refers to D:/Sim-Life/server-data. Do not stop or remove it without checking purpose and receiving approval.
- Development node_modules is a junction to D:/Sim-Life-Stage-132/node_modules. This is a dependency to account for before removing old checkout; do not recursively follow/delete junction targets.
- Preserve D:/SimOurHome-LocalHost, D:/Sim-Life-PrivateSoundtrack, D:/Sim-Life-PrivateUfc, D:/Sim-Life-Private-Backups, D:/Sim-Life-Backups, D:/Sim-Life-AudioSources, D:/SimLifeMusic and other unique source assets, backups and data. Never assume a folder is disposable from its name alone.

## Cleanup plan (not executed)
1. Finish/record current cloud QA checkpoint. Identify active task/launch paths, production dependencies, private files and unique source assets; keep live and legacy services untouched unless explicitly authorized.
2. Inventory old worktree heads, branches, dirty/untracked changes and remote reachability in small lightweight batches. Protect detached or local-only commits with named refs; archive unique changes/assets/data. Do not push private files or saves to GitHub.
3. Classify each root item: keep, safely recoverable from Git, generated QA/cache, or unknown/unique. Provide owner the manifest and proposed removals. Unknowns stay protected.
4. Only after explicit cleanup approval, remove verified disposable worktrees using Git worktree commands (no blanket force). Do not remove private media, backups, real saves, secrets, or active paths. Never follow junctions during cleanup. Stage reversible moves for uncertain items; no large copy/compression on the weak host. Verify free space and live health after each safe batch.
5. Migrate the reusable development path if needed, verify Git metadata and any launch dependencies, update AGENTS.md/HANDOFF_LATEST.md. Retain one permanent dev checkout, independent live runtime and minimum infrastructure/asset/backup stores. No new numbered worktrees for ordinary updates.
