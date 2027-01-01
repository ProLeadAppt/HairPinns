# Hashed asset retention

Vite fingerprints JavaScript under `/assets/js/` and CSS under `/assets/`. After a deploy, the previous fingerprints disappear, so open tabs and crawlers that still request the old URLs get a 404. Netlify skew protection does not cover this Vite static site.

This repo keeps recent hashed JS and CSS files available for 30 days.

## How it works

1. Every Netlify build runs the local plugin at `netlify/plugins/retain-assets/`.
2. The plugin writes `/asset-history.json` in the publish directory. Each hashed JS/CSS path is stored with `firstSeen` and `lastCurrent` timestamps.
3. On **production** builds only (`CONTEXT === 'production'`), after `npm run build`:
   - Fetch `https://hairpinns.com/asset-history.json`.
   - Download every previous hashed `.js` / `.css` file that is still within 30 days of `lastCurrent` and is missing from the new publish directory.
   - Copy those files into the new publish directory.
   - Write the merged history and drop entries older than 30 days.
4. If the live history or an individual asset cannot be fetched, the plugin logs the failure and continues. The deploy still succeeds.
5. Deploy previews and branch deploys still build normally and publish their own `/asset-history.json` for that deploy. They do **not** fetch or rewrite production history.
6. Existing files under `/assets/*` win over the missing-asset rule because that rewrite is not forced (`force = false`). Retained files are therefore served as real assets. Unknown `/assets/*` URLs still 404 as uncached plain text.

Production deploys for this site are Netlify builds: git pushes to `main`, and Shopify catalogue rebuilds that POST `NETLIFY_CATALOG_BUILD_HOOK_URL`. Both run `netlify.toml`, so the plugin runs on every production path. GitHub Actions only pings IndexNow after Netlify has already published. There is no `netlify deploy` upload that would skip build plugins. If a future path ever published `dist` without a Netlify build, the same logic can be run with `CONTEXT=production node netlify/plugins/retain-assets/run.mjs`.

The first production deploy after this plugin ships can only start the history from the build that goes live at that moment. There is no earlier `/asset-history.json` to restore from, so fingerprints from the deploy that was live before this change are not recovered.

`src/main.tsx` also reloads once on Vite's `vite:preloadError`, guarded by `sessionStorage`, so a tab that still has a stale shell can pick up the current HTML after a deploy.

## How to turn it off

1. Remove the `[[plugins]]` block for `./netlify/plugins/retain-assets` from `netlify.toml`.
2. Optionally delete `netlify/plugins/retain-assets/` and the `/asset-history.json` header rule.
3. Optionally remove the `vite:preloadError` reload handler in `src/main.tsx`.

The next production deploy will stop copying previous hashed files. After 30 days, leftover retained files disappear on their own only if a later retain run prunes them; with the plugin removed, the following deploy publishes only the current build output.

Leave the non-forced `/assets/*` missing-asset 404 rule in place unless you intentionally want missing hashed files to fall through to another response.
