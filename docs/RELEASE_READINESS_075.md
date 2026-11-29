# SimOurHome - release readiness, 0.75 -> 1.0

## Permanent household contract

After the approved 0.74 clean start, normal releases must not reset or replace the live household. The user-facing reset remains a separate, explicit consent action. The existing public HTTPS origin and Android application ID/signing key remain unchanged. The installed Android WebView and iPhone PWA retrieve web updates by reopening the application; native shell changes still require a separately signed APK.

Main and live remain at a21abeaeafe53bf19bea6be7750e3761c75daed7 until owner approves another release. Development branch feat/final-optimize-075. Never run two writers against the same household directory. Never use live state for tests.

## Verified baseline

Functional commit d985abc58ed5b856a4fcc901f50e468ad4005d12, cloud run 46309224305: all four jobs green. 1339 passed, zero failed, one intentionally skipped (private soundtrack absent from public checkout). Nine browser-rendered locations: sum of draw calls 1258 -> 1190, each triangle count unchanged; 18 screenshots reviewed in before/after contact sheets; no obvious visual regression at overview angles. Resource lifecycle and two-client reconnect/task tests passed. Earlier transfer audit: aggregate compressible bytes 10.03 MB gzip -> 7.15 MB best representation, cold startup 3.53 MB transferred, warmed 17 assets cached. Node route benchmark 149.8 -> 75.8 ms median for 32 identical routes. These are not physical-phone FPS or thermal measurements.

## Final candidate evidence

Commit 155808429b9d781831dd2aba4fc16e0fa152c294: cloud run 46309998193 all five jobs passed, artifact 15329323721 digest checked, 116 public files verified, local staging preserved 8 MP3, 6 MP4 and 1 signed APK. No live save or service changes. This functional candidate still had web metadata 0.74.0; final 0.75.0 version-only change requires its own green artifact before promotion. Local installed media header checks passed; physical phone playback, performance and Windows reboot remain unverified.

## Package and staging gate

The 0.75 workflow creates the deployable artifact only after transfer, complete regression, resources and static-render jobs pass. The final job rebuilds from the same commit, runs isolated package fixtures, writes build-commit.txt, removes build-only .vite manifest, seals and verifies each file with length and SHA256. Reject private state, media, keys, symlinks, invalid paths, wrong commit and unexpected files. Trust the artifact digest returned by GitHub as well as the per-file manifest (the manifest alone is not a signature).

On the local host, extract a verified archive to a separate disposable staging folder. Use:

    node scripts/release-bundle.mjs verify <stage-dist> <full-commit>
    node scripts/release-bundle.mjs stage <stage-dist> <full-commit> <installed-dist>

The stage command checks the public manifest before copying the locally installed declared soundtrack, declared video clips, their manifest and the single existing APK. Copies are exclusive and hash-checked. No live save path is accepted. Do not upload the prepared private folder. On staging failure discard only the staging folder and re-extract the original verified public artifact. Never treat a partial stage as deployable. APK header verification is not a signing-key verification; existing signed APK is copied unchanged.

## Deployment checklist (manual gate; no automatic deployment)

1. Owner approval, exact commit and green release package; verify no active players. Leave current service untouched until preparation succeeds.
2. Back up current executable bundle, launch script and household files locally. Same-disk backups do not protect against disk loss. Never restore old state automatically after the new release has accepted real gameplay.
3. Pause watchdog, stop only known game process, verify listener has stopped. Fast-forward approved source and switch staged dist. Preserve public endpoint and local data directory.
4. Start service. Verify build ID, HTTPS login form, anonymous protected routes, unchanged save/access/trust hashes while idle, private media counts, watchdog resumed. Verify authorized app login, short co-op activity and reconnect on both physical phones.
5. On pre-acceptance failure restore previous source, dist and launch script. Preserve household bytes. If state changed, stop and investigate compatibility rather than automatically overwriting it.
6. Only tag 1.0 after final owner approval and acceptance checks. No forced reboot. Physical mobile frame pacing, heating, real Windows boot recovery and independent off-disk backup remain open.
