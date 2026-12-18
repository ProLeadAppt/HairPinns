# IndexNow setup

IndexNow tells Bing and Yandex when a Hair Pinns URL has changed.

Pushes to `main` run [`.github/workflows/indexnow.yml`](../.github/workflows/indexnow.yml). The job waits 90 seconds for the Netlify deploy, checks that the live key file returns HTTP 200 with the exact key text, then submits canonical `hairpinns.com` sitemap URLs. Pull requests do not run it, and `npm run build` does not call IndexNow.

`scripts/submit-indexnow.js` remains the manual local tool. It reads `public/sitemap.xml` and refuses a live ping when `CI` or `NETLIFY` is set.

## Key file

The live key is `index-now-47c88da6-45b8-45df-af0e-5104971be587`.

1. **Key file:** `public/index-now-47c88da6-45b8-45df-af0e-5104971be587.txt` contains that same key.
2. **Deploy:** The key file is served at `https://hairpinns.com/index-now-47c88da6-45b8-45df-af0e-5104971be587.txt`.
3. **Shared constant:** `shared/indexnow.js` is the only copy used by `scripts/submit-indexnow.js` and `netlify/functions/indexnow.js`.

Do not change the key unless you replace the public file, the shared constant, and this document together. The file name and the file contents must match.

## Preview without a ping

Generate the sitemap first. `npm run build` already does that.

```bash
npm run submit-indexnow -- --dry-run
npm run submit-indexnow -- --changed-only --dry-run
npm run submit-indexnow -- --changed-only --since=2026-12-12 --dry-run
```

`--dry-run` prints the URLs and does not contact IndexNow.

## Changed URLs only

```bash
npm run submit-indexnow -- --changed-only --since=YYYY-MM-DD
```

`--changed-only` does not send the full sitemap. It sends:

- sitemap URLs whose `<lastmod>` is on or after `--since`
- sitemap URLs mapped from the current git diff, including changed files under `src/data/blog-posts/`

A live run still needs a person to approve it. If `CI` or `NETLIFY` is set, the script refuses to ping unless `INDEXNOW_ALLOW_LIVE=1`.

## Full sitemap

```bash
npm run submit-indexnow
```

This reads `public/sitemap.xml` and submits every URL to `https://api.indexnow.org/indexnow`. Use it only when a full resubmit is approved. Prefer `--changed-only` for ordinary content updates.

## Automatic ping after a production deploy

`.github/workflows/indexnow.yml` is the production path.

- A push to `main` waits 90 seconds, then submits sitemap URLs whose `<lastmod>` is within the last 48 hours. A URL with no `<lastmod>` is included.
- Manual dispatch takes `since_hours` (`0` submits every canonical sitemap URL) and `submit` (`false` prints the list and does not POST).
- Host, key, key location, and sitemap URL are hardcoded in the workflow. No repository secret or variable is required.
- The submitter is `scripts/indexnow-submit.mjs`. It reads the live sitemap at `https://hairpinns.com/sitemap.xml`, follows a `<sitemapindex>` when one is present, and POSTs only to `https://api.indexnow.org/indexnow` when `--submit` is passed.

Preview the same selection locally. This does not contact IndexNow:

```bash
node scripts/indexnow-submit.mjs --since-hours=48
node scripts/indexnow-submit.mjs --since-hours=0
```

## When to run

- After an approved production deploy, the GitHub Action submits the changed canonical URLs
- After new suburb pages, blog posts, or products go live
- Not during a pull request build, and not as part of `npm run build`

## Related docs

- [Multi-Channel Map Setup](multi-channel-map-setup.md)
- [GMB Sync Checklist](gmb-sync-checklist.md)
