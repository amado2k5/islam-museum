# Hosting: university.islam.museum

What exists in Cloudflare for the open-learning programme, who made it, and what replaces it. Kept here so that the
state of the host is never a guess.

## What is live now (9 December 2026)

| Thing | Value |
| --- | --- |
| Host | `https://university.islam.museum` |
| Worker | `islam-museum-university` (static assets only, no script) |
| Second address | the Worker's own `workers.dev` address (Cloudflare's default; left on) |
| Custom domain | `university.islam.museum`, environment Production, zone `islam.museum`. Cloudflare made the DNS record and the certificate when the domain was attached. |
| What it serves | The holding page in [`holding/`](holding/): three files, `index.html`, `_headers`, `robots.txt`. |
| Unknown paths | "Not found handling" is `single-page-application`: every path answers 200 with the holding page, so a link to `/en/` or to a course does not meet a bare 404 before the first release. |
| Search engines | Shut out twice: `robots.txt` disallows everything, and `_headers` sends `X-Robots-Tag: noindex, nofollow` on every path. The page also carries the `robots` meta tag. |
| Cost | Requests to a Worker that has only static assets are not billed (Cloudflare says so on the Worker's own Metrics panel). |

The holding page names the programme "Open Islamic Education", in the seven languages of the museum, and says that it
grants no degree and no academic credit. It does not call itself a university.

## Who made it, and on whose word

The founder asked for it in the session of 9 December 2026 ("open cloudflare in browser to setup
university.islam.museum") and, asked what to create, chose "Host + holding page". The agent of that session
(`fable`) then did three things in the Cloudflare dashboard, in the founder's own signed-in browser:

1. Created the Worker `islam-museum-university` by uploading the three files of `holding/`.
2. Attached the custom domain `university.islam.museum` to it.
3. Uploaded the three files a second time (deployment `7cca1f84`), after centring the mark above the title.

This is the one exception to the rule that no agent deploys (AGENTS.md): a holding page, on the founder's explicit
word, for a host that had nothing behind it. It is not a precedent. The programme's releases are the founder's alone,
through the programme's own deploy workflow.

Checked after the second upload, from outside Cloudflare: `/`, `/en/` and `/ar/courses/ARB101/` answer 200 with the
holding page; the response carries `x-robots-tag: noindex, nofollow`; `/robots.txt` disallows everything.

## Before this

`university.islam.museum` had no record of its own. It fell through the zone's wildcard, `*.islam.museum` CNAME
`amado2k5.github.io` (proxied), and showed GitHub Pages' 404. That wildcard still covers every other name that has
no record of its own (for example `learn.islam.museum`). A name that points at GitHub Pages with no site behind it
can be claimed by another GitHub account unless the domain is verified in the owner's GitHub Pages settings: worth
the founder's look. Nothing was changed about it.

## What replaces the holding page

The first release of the programme, deployed by the founder from the `university/` workspace: the same Worker name
and the same custom domain, so nothing in DNS changes on that day. The release build must not carry the holding
page's `noindex` unless the founder still wants the host closed to search engines.

## To undo it

In the Cloudflare dashboard: Workers & Pages, `islam-museum-university`, Domains, remove `university.islam.museum`
(Cloudflare removes the DNS record with it); then Settings, delete the Worker. The name then falls back to the
wildcard, as before.
