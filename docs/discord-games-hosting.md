# Discord Daily Games — hosting & verification URLs

Discord application: **Islam Museum Daily Games** (ID 1583990224302776513), Activities enabled, owner amado (2FA enabled 19 Dec 2026; Islam Museum team creation/assignment in progress).

## Terms / Privacy (this PR)
Static pages in `site/public/discord-games/`, registered as R2 quick files: after the one-time shared Worker rollout carrying this revision, publish/update them immediately with **Deploy quick files to PRODUCTION**, files `discord-games/index.html,discord-games/terms.html,discord-games/privacy.html` (founder direction 19 Dec 2026: immediate files may deploy to production with the quick-files workflow).
- Terms: https://islam.museum/discord-games/terms.html
- Privacy: https://islam.museum/discord-games/privacy.html
- Landing: https://islam.museum/discord-games/
Enter the Terms/Privacy URLs in Developer Portal → General Information to clear those verification criteria.

## Activity hosting (separate from main site)
The Activity bundle (`~/workspace/discord-daily-games/activity/`, ~53 MB, 758 files, Atlas 3D optimized 3.1 MB, SDK vendored) is too large for the main repo/site build. Host it as its own static site:
- Suggested host: Cloudflare Pages project `discord-games` → custom domain `discord-games.islam.museum` (Ahmad deploy step; Cloudflare is Mac-Chrome only).
- Discord URL Mapping: `/` → `discord-games.islam.museum` (replace the placeholder `islam.museum` mapping set at app creation).
- All assets are relative/same-origin; no external fetch/WebSocket, so one mapping covers CSP.
- Bot Worker (`bot/worker.js`) deploys separately; set DISCORD_PUBLIC_KEY, Interactions Endpoint, register commands.

## Remaining verification gates
Team assignment, Terms/Privacy URLs (above), team-owner identity verification (Ahmad only, Stripe ID/selfie), private test desktop+mobile, then Discovery opt-in + Community support server.
