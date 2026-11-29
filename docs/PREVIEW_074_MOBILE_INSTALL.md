# 0.74 — private mobile installation, checkpoint 1

Base: approved v0.73.0 (2ccd349bd113554f97507e397a3487092bae0749). Separate worktree, no production deployment or reset. First step is installable web shell, then Android native wrapper and secure hosting after explicit cost/hosting approval.

- PWA manifest: standalone portrait, same-origin root start and scope, stable name, existing SimOurHome house/heart brand with 180/192/512 PNG and maskable launcher icon. iOS apple-touch-icon and standalone metadata. No new gameplay or graphics.
- Optional network-only service worker on secure context: only failed root navigations show a stateless notice and retry; no cache storage, offline simulation, saved snapshots, token or media caching; live connection and existing trust logic unchanged. Manifest/worker served no-store and correct MIME.
- Android shell not yet built; final HTTPS origin not selected. Native WebView must allow only its configured HTTPS origin, reject certificate errors and mixed content, not expose arbitrary JS interfaces, preserve local auth storage, support portrait and real lifecycle; private signed APK from cloud, no Google Play. No private signing keys in repo. Safari PWA install and actual Android WebView require physical verification. Existing local HTTP remains LAN-only.
- QA: focused manifest/PNG dimensions, server MIME/headers, service worker bypass/failure/recovery; cloud mobile Chromium offline/online recovery and existing startup scenario. No heavy local browser. Physical install, actual FPS, public HTTPS and new host not yet verified.
