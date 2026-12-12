# IndexNow setup

IndexNow lets you tell Bing and Yandex when a Hair Pinns URL has changed. Run it by hand after an approved deploy. `npm run build` does not call IndexNow, and pull request builds must not send a live ping.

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

## When to run

- After an approved production deploy, when pages were added or updated
- After new suburb pages, blog posts, or products go live
- Not during a pull request build, and not as part of `npm run build`

## Related docs

- [Multi-Channel Map Setup](multi-channel-map-setup.md)
- [GMB Sync Checklist](gmb-sync-checklist.md)
