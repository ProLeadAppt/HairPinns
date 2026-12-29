# Hair Pinns online emails

These pages let someone open a Hair Pinns marketing email on the website.

## Add the next email

1. Save the approved email HTML as `src/data/emails/<slug>.html`.
2. Import that file in `src/data/emails/index.ts` and add it to `HTML_BY_FILE`.
3. Add one object to `src/data/emails/catalog.json` with:
   - `slug`
   - `title`
   - `pageTitle` (under 60 characters)
   - `date` (`YYYY-MM-DD`)
   - `summary`
   - `metaDescription` (under 155 characters)
   - `ogImage` (absolute `https://hairpinns.com` share image, 1200x630; falls back to the default Hair Pinns image)
   - `ogImageAlt` (short description of that share image)
   - `htmlFile`
   - `sent` (`false` until the email has gone out)
4. Keep `sent` as the only publish flag. While it is `false`, the page stays noindex and out of the sitemap, and it does not appear on `/emails/`. Flip `sent` to `true` after the email is sent. That turns indexing on, sets the canonical URL, and adds the page to the sitemap.

The page template strips inbox-only bits such as Liquid tags, the hidden preheader, unsubscribe links and tracking pixels. Keep the approved email wording in the HTML file.
