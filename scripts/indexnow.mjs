#!/usr/bin/env node
/**
 * Tells IndexNow (Bing, Yandex, Naver, Seznam, Yep...) which pages changed.
 *
 *   node scripts/indexnow.mjs                 URLs changed in the last commit (git diff HEAD~1 HEAD)
 *   node scripts/indexnow.mjs --all          every URL in the live sitemaps (one-time bootstrap)
 *   node scripts/indexnow.mjs --sitemaps      only the sitemap index and sitemaps
 *   node scripts/indexnow.mjs --host university.islam.museum   that host's sitemap URLs + root
 *   node scripts/indexnow.mjs --host dive.islam.museum         likewise (also games.islam.museum)
 *
 * Every mode also names the sitemap files listed in the live sitemap-index.xml (read past the edge cache), so the
 * search engines learn about all of them, the newest included.
 *   add --dry-run to print what would be sent without sending it
 *
 * The islam.museum sitemap (@astrojs/sitemap) carries no <lastmod>, so changed
 * URLs are derived from the files the last commit touched instead:
 *   data/<class>/<slug>.yaml      ->  /<lang>/<class>/<slug>/ in each of ar, en, ur, fr, es
 *   content/<lang>/<class>/<slug>.md  ->  /<lang>/<class>/<slug>/
 * Anything else that changed (templates, styles, i18n) is covered by
 * re-submitting the sitemap index, which prompts a recrawl.
 *
 * The key is site/public/<key>.txt, served at https://islam.museum/<key>.txt.
 * Nothing is sent unless this script is run: the deploy workflow runs it after
 * a deploy. Needs a checkout with at least fetch-depth 2 for the default mode.
 *
 * Production only: this script hard-fails for any host other than
 * islam.museum and its production subdomains university/dive/games, so
 * staging twins (uat*.islam.museum) can never be announced. Each host has
 * its own distinct key, served at that host's root. See docs/indexnow.md.
 */
import { readFile, readdir } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const argv = process.argv.slice(2);
const hostArg = (() => { const i = argv.indexOf('--host'); return i >= 0 ? argv[i + 1] : null; })();
const siteUrl = (hostArg ? `https://${hostArg}` : (process.env.PUBLIC_SITE_URL || 'https://islam.museum')).replace(/\/$/, '');
const host = new URL(siteUrl).host;
// Production only — hard fail. IndexNow must never announce staging twins
// (uat.islam.museum, uat-api.islam.museum, uat-dive/uat-games) or any other
// host. Deploy workflows gate to production; this guard keeps it true always.
const ALLOWED_HOSTS = ['islam.museum', 'university.islam.museum', 'dive.islam.museum', 'games.islam.museum'];
if (!ALLOWED_HOSTS.includes(host)) {
  throw new Error(`IndexNow is production-only: refusing to submit for host "${host}" — only ${ALLOWED_HOSTS.join(', ')} may be announced.`);
}
// Distinct public key per subdomain (served at that host's root by its build/Worker).
const SUBDOMAIN_KEYS = {
  'university.islam.museum': '7681bf51e08bebdfd27c2febf5bed934',
  'dive.islam.museum': '49f1e584a3f30394b56e930e5871533a',
  'games.islam.museum': 'bd61acf7f31c8b82c6ffa0d125ef28cd',
};
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const BATCH_SIZE = 10000; // IndexNow accepts up to 10,000 URLs per request.
// Right after a fresh deploy IndexNow can take a few minutes to re-fetch the key
// file and briefly answers 403 SiteVerificationNotCompleted: retry through that.
const MAX_ATTEMPTS = 8;
const RETRY_DELAY_MS = 20000;

const args = argv;
const flag = name => args.includes(`--${name}`);
const dryRun = flag('dry-run');

let keyFileName, key;
if (SUBDOMAIN_KEYS[host]) {
  key = SUBDOMAIN_KEYS[host];
  keyFileName = `${key}.txt`;
} else {
  keyFileName = (await readdir('site/public')).find(name => /^[a-fA-F0-9-]{8,128}\.txt$/.test(name));
  if (!keyFileName) throw new Error('No IndexNow key file in site/public/ (expected <key>.txt).');
  key = (await readFile(`site/public/${keyFileName}`, 'utf-8')).trim();
}
const keyLocation = `${siteUrl}/${keyFileName}`;

const unescape = value => value.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

async function urlsFromGit() {
  let out;
  try {
    ({ stdout: out } = await execFileAsync('git', ['diff', '--name-status', 'HEAD~1', 'HEAD']));
  } catch {
    console.log('No HEAD~1 (shallow or first commit); falling back to sitemap ping.');
    return null;
  }
  const urls = new Set();
  let entityChanges = 0;
  for (const line of out.split('\n')) {
    const m = line.match(/^[AMDRC]\d*\s+(.+)$/);
    if (!m) continue;
    const f = m[1].trim();
    let dm = f.match(/^data\/([^/]+)\/([^/]+)\.yaml$/);
    if (dm) {
      const [, cls, slug] = dm;
      // An entity's page exists in every language of the site, whatever its prose.
      for (const lang of ['ar', 'en', 'ur', 'fr', 'es', 'tr', 'id']) urls.add(`${siteUrl}/${lang}/${cls}/${slug}/`);
      entityChanges++;
      continue;
    }
    dm = f.match(/^content\/(ar|en|ur|fr|es|tr|id)\/([^/]+)\/([^/]+)\.md$/);
    if (dm) {
      const [, lang, cls, slug] = dm;
      urls.add(`${siteUrl}/${lang}/${cls}/${slug}/`);
      entityChanges++;
    }
  }
  return { urls: [...urls], entityChanges };
}

// The sitemap files the live site lists, read from sitemap-index.xml (the file the build writes; /sitemap.xml is a
// copy of it) and past the edge cache: on 20 November 2026 a copy of /sitemap.xml made while the deploy was running
// still listed 7 of the 11 sitemaps hours later, so a ping built from it left out the newest ones (the French and
// Spanish pages). Empty when the index cannot be read; the caller then still names /sitemap.xml.
async function liveSitemapUrls() {
  try {
    const res = await fetch(`${siteUrl}/sitemap-index.xml?nocache=${Date.now()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return [...(await res.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(m => unescape(m[1]));
  } catch (err) {
    console.log(`Could not read ${siteUrl}/sitemap-index.xml (${err.message}); naming ${siteUrl}/sitemap.xml only.`);
    return [];
  }
}

async function urlsFromLiveSitemaps() {
  const sitemapUrls = await liveSitemapUrls();
  const urls = [];
  for (const sm of sitemapUrls) {
    const xml = await (await fetch(sm)).text();
    for (const lm of xml.matchAll(/<loc>(.*?)<\/loc>/g)) urls.push(unescape(lm[1]));
  }
  return { urls, sitemapUrls };
}

let urlList;
if (SUBDOMAIN_KEYS[host]) {
  const urls = new Set([`${siteUrl}/`, `${siteUrl}/sitemap.xml`]);
  try {
    const res = await fetch(`${siteUrl}/sitemap.xml?nocache=${Date.now()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    for (const m of (await res.text()).matchAll(/<loc>(.*?)<\/loc>/g)) urls.add(unescape(m[1]));
  } catch (err) {
    console.log(`Could not read ${siteUrl}/sitemap.xml (${err.message}); submitting root + sitemap only.`);
  }
  urlList = [...urls].filter(u => { try { return new URL(u).host === host; } catch { return false; } });
} else {
let sitemapUrls = [`${siteUrl}/sitemap.xml`, `${siteUrl}/sitemap-index.xml`, ...(await liveSitemapUrls())];
if (flag('all') || flag('sitemaps')) {
  const live = await urlsFromLiveSitemaps();
  sitemapUrls = [...new Set([...sitemapUrls, ...live.sitemapUrls])];
  urlList = flag('sitemaps') ? [`${siteUrl}/sitemap.xml`, ...sitemapUrls] : [...live.urls, ...sitemapUrls];
} else {
  const git = await urlsFromGit();
  if (git === null) {
    urlList = sitemapUrls;
  } else if (git.urls.length === 0) {
    console.log('No entity pages changed in the last commit; pinging sitemaps only.');
    urlList = sitemapUrls;
  } else {
    console.log(`${git.entityChanges} entity file changes -> ${git.urls.length} page URLs.`);
    urlList = [...git.urls, ...sitemapUrls];
  }
}
}

urlList = [...new Set(urlList)];
if (urlList.length === 0) {
  console.log('Nothing to submit.');
  process.exit(0);
}

console.log(`${dryRun ? '[dry run] Would submit' : 'Submitting'} ${urlList.length} URLs to IndexNow as ${host} (key file ${keyLocation}).`);
if (dryRun) {
  for (const url of urlList.slice(0, 20)) console.log(`  ${url}`);
  if (urlList.length > 20) console.log(`  ... and ${urlList.length - 20} more`);
  process.exit(0);
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
for (let i = 0; i < urlList.length; i += BATCH_SIZE) {
  const batch = urlList.slice(i, i + BATCH_SIZE);
  const batchNumber = i / BATCH_SIZE + 1;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key, keyLocation, urlList: batch })
    });
    if (response.ok) {
      console.log(`Batch ${batchNumber} (${batch.length} URLs): ${response.status} ${response.statusText}`);
      break;
    }
    const text = await response.text();
    if (response.status === 403 && text.includes('SiteVerificationNotCompleted') && attempt < MAX_ATTEMPTS) {
      console.log(`Batch ${batchNumber}: key verification pending (attempt ${attempt}/${MAX_ATTEMPTS}), retrying in ${RETRY_DELAY_MS / 1000}s...`);
      await sleep(RETRY_DELAY_MS);
      continue;
    }
    console.error(`Batch ${batchNumber} (${batch.length} URLs): ${response.status} ${response.statusText}\n${text}`);
    process.exitCode = 1;
    break;
  }
}
