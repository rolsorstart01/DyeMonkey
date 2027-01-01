# Performance notes

## 2027-01-01: site-speed-polish

Measured without a browser lab (PageSpeed API quota was used up), so these are byte and request counts, not Lighthouse scores.

| | Before | After |
|---|---|---|
| Third-party hosts before first paint | 2 (fonts.googleapis.com, fonts.gstatic.com) | 0 |
| Render-blocking font CSS | 1 cross-origin request (~15 KB, ~1 KB gzip) | none (3 @font-face rules in the bundle) |
| Font files | 3 woff2, ~98 KB, discovered after the Google CSS loads | same 3 woff2 from this site, the 2 above the fold preloaded |
| Favicon | 404 on every visit | 1 small SVG |
| Repeat-visit caching | images and fonts revalidated every visit | fonts cached 1 year, images 7 days |

Left as is (already inside budget): main JS ~63 KB gzip with admin split off, product images 11-110 KB WebP with fixed 4:5 frames and lazy loading (no layout shift).

Next idea: the shop renders only after JavaScript runs (empty #root), so first paint waits for the JS bundle. Prerendering the hero into index.html would help most on slow phones.
