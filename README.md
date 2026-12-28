# Maia website

Public marketing website for Maia Front Desk, by Gavakata Software LLC.

- GitHub Pages: https://xglenng.github.io/maia-website/
- Sites: https://maia-front-desk.xglenng.chatgpt.site
- App installation: https://app.maia.gavakatasoftware.com/install

## Source and publishing

`dist/index.html` and `dist/style.css` are the Sites deployment source. The root `index.html` mirrors that page with its stylesheet pointing to `dist/style.css`, for GitHub Pages configured to publish `main` / root. `.nojekyll` disables Jekyll processing.

Demo images live in `dist/images/demo/`. They are captures of a local Maia instance with fictional data; the inbox conversation and draft are scripted examples rather than live AI output. The sync script adjusts image links for the root Pages entry point.

The interactive sample chat in `dist/demo.js` runs entirely in the browser with scripted replies and fictional services and times. It does not send messages, store contact details, create appointments, or process payments. The sync script also adjusts its script path for GitHub Pages.

After editing the HTML, synchronize the Pages entry point:

```sh
python3 scripts/sync-pages.py
```

A GitHub push updates GitHub Pages only. Sites publishing is separate. The Maia application runs on Render at https://app.maia.gavakatasoftware.com.

## SEO publishing

Run `python3 scripts/sync-pages.py` after editing pages. It mirrors the HTML for GitHub Pages and creates the sitemap and robots file for both outputs. Update a page’s `last-modified` metadata only after a substantive change. Keep that date stable when rebuilding or mirroring.

The security policy in `dist/_headers` uses the static-host headers format. GitHub Pages does not apply this file. Configure the headers at the public domain’s edge if the origin cannot set them. Keep CSP report-only while reviewing browser violations, and verify that HTTP redirects to HTTPS before enabling HSTS with subdomains.

The public IndexNow verification file lives at the home domain root. Use its filename without the extension as the key. Run `INDEXNOW_KEY=<key> python3 scripts/submit-indexnow.py` once the new sitemap is live. The script verifies the live key and sitemap before sending a single request.
