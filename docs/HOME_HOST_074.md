# SimOurHome home hosting — approved architecture

Owner chose ALINA-PC rather than renting a VPS. Preserve approved production 0.73 and its current household; no migration/reset, no extra web login. Keep GitHub development/cloud QA unchanged.

1. Windows task SimOurHome-LocalServer starts protected local game at logon. Keep PC plugged in, signed in (screen can be locked), online and awake. Check lid and reboot separately. Do not modify unrelated network settings.
2. Tailscale Personal plan trial: owner must complete SSO for the laptop and enroll the two phones. Keep a dedicated tailnet with only these devices, or explicit grants limiting access to the game HTTPS port. Do not enable Funnel, exit node, subnet routing, or public router port forwards. Tailnet membership is the private perimeter. Existing role codes are still required once and remembered by the game. Mobile carrier access may fail; verify outside Wi-Fi.
3. After successful enrollment, use private Serve with persistent HTTPS forwarding to http://127.0.0.1:3111, confirm actual assigned ts.net hostname and a real WebSocket handshake. Do not assume address; verify settings and ensure no existing unrelated Serve configs overwritten. Do not activate any public proxy/admission or staging Basic Auth. Use existing trust and same-origin WSS.
4. 0.74 release only after approval and exact tests. Bind Android build to verified HTTPS origin, sign privately; install iPhone PWA via Safari. Test first login, subsequent launch, mobile data, reconnect, both players, media and PC restart. No performance guarantee from a native wrapper. Existing Android safe graphics profile remains; verify real device quality before changing.
5. Keep backups off active data directory; do not reset family after actual play starts. If Tailscale fails on phone networks, evaluate another transport, not more game code or automatic paid purchase.

The local Windows task is outside Git, so the repository alone does not provision this host. Installer and account enrollment are separate. Do not store credentials, tokens, private URLs or APK signing secrets in Git.
