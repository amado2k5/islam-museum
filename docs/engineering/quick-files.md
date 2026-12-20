# Quick podcast, discovery and Discord Games releases

Manual founder actions only. The museum’s podcast XML lives in Git under `site/public/podcast/`. Audio remains on the host named in each enclosure. The unrelated root `/feed.xml` is the museum news feed generated from the graph and Git history.

## Publish an episode

1. Publish the audio on its media host first. Check that it plays, supports byte ranges and has the advertised byte count. Add the RSS item to the right file on main, keep existing GUIDs stable, and update channel dates as applicable.
2. In GitHub Actions choose **Deploy quick files to UAT** or **Deploy quick files to PRODUCTION** on main. Enter one selection below and leave **build_run_id** blank to package and publish directly. Production retains the usual hourly spacing and emergency override. UAT has its own bucket and queue.
3. Check the public URL and episode GUID in the job summary and feed respectively. Podcast platforms refresh on their own schedules. An updated feed does not force an immediate directory refresh.

| Files field | Publishes |
| --- | --- |
| `podcast/university-feed.xml` | Open Islamic Education |
| `podcast/feed.xml` | English Hudhud |
| `podcast/feed-ar.xml` | Arabic Hudhud |
| `podcasts` | All podcast XML files, the default |
| `podcast/university-cover.jpg,podcast/university-feed.xml` | Cover before feed |
| `robots.txt,BingSiteAuth.xml` | Discovery files |
| `discord-games/index.html,discord-games/terms.html,discord-games/privacy.html` | Discord Daily Games landing, Terms and Privacy |

To test and promote the same bytes, run **Build quick files (podcasts and discovery)** once. Copy its numeric **run ID** from the summary into each deploy. The ID overrides the files field. Artifacts expire after 14 days. The publisher checks workflow identity, success, source branch, commit, hashes and the selected files against current main. Rebuild if any selected file changed.

## First use and cache behaviour

Podcast files already use the museum’s R2 bucket. The old Worker can serve a cached copy for a day and stale content during revalidation. Roll out the revised site Worker and shared files once per environment from this revision or newer. Use the regular shared-parts release or the next complete fast release. The Worker bypasses caching for these paths and sends `X-Museum-Quick-File: r2`. Published discovery files move to R2 with a static fallback during migration. Before writing anything, the quick job checks the Worker marker on the selected public paths. A new podcast or Discord Games path returning 404 uses an existing podcast feed to check the route. A missing marker stops the whole bundle before publication.

For an old Worker, run **Build islam.museum by language** on current main with **Parts to build** set to `shared`. Use that run ID in **Deploy shared parts to production** or its UAT equivalent. Verify the ordinary feed URL returns the marker, `Cache-Control: no-store` and the expected episodes. A query string can bypass a stale copy and is not proof that subscribers see the update. A zone purge does not clear Workers Caching. Do not repeatedly upload a verified object to fix a stale edge.

## Scope and recovery

- No Astro, graph, translation, Pagefind, Worker or Pages deployment in a quick run. A sparse checkout contains the script and allowed sources. Limit 30 files at 5 MiB each. Podcast filenames use lowercase letters, digits and hyphens with XML, JPG or PNG extensions. The only HTML allowed is the three named Discord Daily Games pages (`discord-games/index.html`, `terms.html`, `privacy.html`), validated as complete HTML documents; all other site HTML, scripts, generated news, sitemaps and arbitrary bucket paths stay outside this workflow. The Discord pages are R2-served like podcast files, so the one-time shared Worker rollout below must include this revision before their first quick publish.
- The publisher uses existing environment credentials, checks the exact bucket and hostname, verifies R2 reads and updates only selected SHA-256 entries in `_r2-sync/manifest.json` using the original ETag. There is no delete or bucket listing. The normal manifest writer queue serializes these writes with museum releases and cleanup while unrelated publishers remain independent.
- A bundle is not atomic. If an upload or manifest write fails, inspect the run and re-run the selected files from current main. Unchanged bytes are verified and skipped. A public verification failure happens after R2 publication. Check the live Worker and response headers. For the three Discord Games HTML pages, public verification is byte-exact apart from the one WebMCP bridge script Cloudflare injects into HTML at the edge (`/.webmcp/bridge.js`); any other difference still fails. To roll back, revert the relevant source file on main and publish that path again. A subsequent older full or shared artifact could restore older feed bytes. Use a fresh build for the next shared release.
- Validation checks RSS structure, titles, unique GUIDs, dated items and HTTPS audio enclosure metadata. It does not download or authenticate third-party audio. Review the XML diff for removed episodes. Run `python3 -B scripts/test_quick_files.py` and the repository deployment, cleanup and routing tests when changing this flow.
