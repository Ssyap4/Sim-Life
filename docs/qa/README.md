# Current owner policy (2026-12-10)

See ../../AGENTS.md: all computational QA, including targeted tests and builds, runs in cloud. ALINA-PC is only for lightweight file/Git/approved release operations.
Stage 133 focused + actual browser scene matrix: .github/workflows/qa-pet-133.yml (feature branch code changes/manual dispatch). Home, sea, azure resort, snow. Full regression separately at release acceptance, not on every minor change.
The inventory below describes the older maintenance baseline and is not an exhaustive list of subsequent branch-specific workflows.

---

# SimOurHome 1.0 QA ? active workflow inventory

Maintenance baseline: 804c8ee (1.0.0). Historical workflows are retained verbatim in
`docs/qa/archived-workflows/` for recovery and investigation; GitHub Actions
does not discover them there. Historical test scripts, source tests, art export
recipes and release evidence are not deleted. Old docs and old branches remain
historical; restore or adapt a specific archived recipe only if needed.

## Active checks

| Workflow | Trigger | Purpose |
| --- | --- | --- |
| qa-lightweight.yml | PR to main, code/test/config/workflow paths | TypeScript only |
| qa-focused.yml | Manual | One bounded set of server tests, furniture SKU/catalog audit, one browser scenario, or sealed preview |
| release-100.yml | Manual only | Full release regression, catalog audit, browser matrix and SHA-sealed release artifact |
| resort-checkout.yml | Manual | Short resort return scenario |
| diagnostics-077.yml | Manual | Device diagnostics tests and browser check |
| android-shell-074.yml | Manual | Android shell, optionally configured host QA |
| android-local-package-074.yml | Manual | Offline packaging template |
| proxy-074.yml | Manual | Synthetic HTTPS/Caddy/admission staging |
| public-origin-074.yml | Manual | Public-origin and admission security checks |

The old branch-specific pushes and unfiltered PR triggers were removed.
No full regression or release bundle runs automatically on ordinary PRs.
Current branch and commit must be selected explicitly for manual QA.
No deployment or production access is performed by these workflows.

## Focused dispatch examples

- tests: `verdell-bed.test.ts postrelease-household.test.ts`
- furniture: `pet-bed-stairs` (blank target runs the complete catalog only)
- browser: `qa-resort-checkout.mjs`, artifact_dir `simourhome-070-checkout`
- browser: `qa-resort-water-070.mjs`, browser_args `--vlad`, artifact_dir `simourhome-070-water`
- bundle: leave target empty; this is an isolated preview artifact, not release acceptance.

For browser scripts check their actual output directory, required environment,
arguments and fixture assumptions first. Complex multi-job workflows are
recoverable from the archive but should not be reactivated wholesale. Only
run the full 1.0 gate on an explicitly selected significant release candidate.
Preserve existing production state, access, trust, and private media. Use
synthetic saves for QA; heavy browser/full server regression stays in cloud.

The general furniture audit now retains the starter bed for pet-bed-stairs,
uses the actual auto-placement solver and verifies both original and alternate
reachable placements plus the bed action and store/sell lifecycle.
