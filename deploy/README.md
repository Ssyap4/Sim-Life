# Private VPS staging design (not provisioned)

The public reverse proxy and game upstream are separate. Do not copy the existing LAN service or its data into a public root. Do not expose port 3111. The files here are staging templates, not an unattended deployment. No DNS, VPS, secrets, or production login changes have been made.

- Linux x86_64 VPS with supported Node 24, Caddy >=2.8, systemd. Build from approved source in cloud, ship dist plus server/src and runtime dependencies including tsx; no heavy compilation on the production VPS. Start with 1–2 vCPU/2 GB RAM as an estimate; measure actual RAM, disk, CPU and network load before selecting final plan.
- Separate service users `simourhome-production`, `simourhome-preview`, separate immutable release directories/symlinks, separate data under `/var/lib/simourhome/{production,preview}`; never share access files or trust tokens between environments. Production env file example (actual domain must be approved):
  ```
  HOST=127.0.0.1
  PORT=3111
  SIM_LIFE_DATA_DIR=/var/lib/simourhome/production
  SIM_LIFE_PUBLIC_ORIGIN=https://YOUR_REAL_DOMAIN
  SIM_LIFE_TEST_NO_CODES=0
  ```
  Preview uses its own domain, port, user, access codes and 100000 RUB fixture, not passwordless public mode. Restrict SSH, firewall permit only public HTTPS/ACME; loopback ports not public. Keep environment and credentials outside Git. Verify filesystem owner and service permissions.
- Caddyfile provides a **staging** HTTP Basic Auth perimeter for all requests (HTML, assets, media, WSS). Use real unique strong credentials hashed by `caddy hash-password`, never the sample values or existing game codes. Set the environment placeholders in a protected Caddy service environment; configure a separate protected site for preview. Authorization header is stripped before forwarding. Private no-store response policy is conservative during this phase; evaluate performance later. Test certificate issuance and public DNS. Do not copy private media until perimeter validated on actual host. Caddy automatic HTTPS, upstream retains original Host. HTTPS is mandatory, no certificate bypass.
- Important unresolved UX: Android WebView HTTP auth and Safari standalone/WSS authentication must be tested. The staging perimeter is not yet a decision to require two logins in the final game. Need durable private access with existing trusted-device UX, not a bypass. No claim that current shell can enter Basic Auth protected site. Do not publish a playable APK until the final origin and admission design are chosen.
- Backups: script creates a verified tar + SHA256 of the entire data directory, including access/trust and album files, only when service is stopped in an approved maintenance window. No automatic stop/reset. Store a second encrypted off-host copy, restrict access, test restore into separate preview directory. Do not use archive extraction directly over live data. The script is a template and has no automatic scheduler yet. Production release approval and rollback remain separate.
- Before production: verify both phones, WSS, auth, foreground/background, private media, rejection of foreign origins, backup restore, resource usage and no clock advancement with nobody online. Maintain separate approved-release process; never reset active family progress after real play starts.

## Staging admission follow-up
Native Android now implements a bounded HTTP auth prompt for the configured host, with explicit cancellation and no app-owned persistent password store. This is staging UX, not the final single-login solution. Cloud browser QA exercises both real game roles behind Caddy, remembers the game token and reopens one role without its game code. The ephemeral browser test bypasses only the internal QA CA validation; production app never ignores certificate errors. Physical WebView/Safari, long-term perimeter login persistence and final admission design remain pending.

## Candidate one-code admission (not yet approved for exposure)
Enable both SIM_LIFE_PUBLIC_ORIGIN and SIM_LIFE_PUBLIC_ADMISSION=1, then test Caddyfile.admission instead of staging Basic Auth. Server handles a role-bound Secure HttpOnly SameSite Strict cookie, backed by existing device token hashes, 30-day validity, same-origin POST and bounded global login attempts. Global limiter may temporarily block valid users during attack; production firewall/admission monitoring remains necessary. Only launcher metadata/icons and shell worker public, game assets/media/state protected. Never deploy this proxy without explicitly enabled admission. Verify unauthenticated access before copying any private data. Actual HTTPS browser/WebView and expiry/logout recovery still required. Basic Auth remains the safe staging fallback.
