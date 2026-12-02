# Harwood Event Center — website

One-page venue site for Harwood Event Center, 609 N. Harwood Street, Dallas, TX 75201.
Static HTML/CSS/JS served by a Cloudflare Worker (same setup as the MUSE site).
All content is in `index.html` so search engines and AI assistants can read it without running JavaScript.

```
wrangler.jsonc          Cloudflare Worker config (serves ./public, uses 404.html)
public/
  index.html            page content, meta tags and structured data (JSON-LD)
  style.css             styles
  script.js             menu, slideshow, gallery filter, lightbox (behavior only)
  404.html              not-found page
  robots.txt            crawler rules (search + AI bots allowed) and sitemap link
  sitemap.xml           page + image sitemap
  llms.txt              plain-language venue summary for AI assistants
  site.webmanifest      app name/icons
  _headers              security + cache headers (Cloudflare)
  favicon.ico
  img/                  venue photos (640/800/1024/full widths), floor plan, logo, icons
  img/gallery/          put past-event photos here
  video/                put past-event videos here
```

## Before launch — fill these in

1. **Domain.** The site assumes `https://harwoodeventcenter.com/`. If the domain is different,
   find-and-replace `harwoodeventcenter.com` in `index.html`, `robots.txt`, `sitemap.xml` and `llms.txt`.
2. **Tripleseat form.** Find-and-replace
   `https://xoxodallas.tripleseat.com/dynamic_party_request/6976` (currently Seek's form) with Harwood's own
   Tripleseat link in `index.html` and `llms.txt`.
3. **Phone, email, hours, socials.** When you have them, add to the venue block in the JSON-LD in `index.html`:
   ```json
   "telephone": "+1-214-000-0000",
   "email": "events@harwoodeventcenter.com",
   "sameAs": ["https://www.instagram.com/...", "https://www.facebook.com/..."],
   ```
   and show the same phone/email in the footer. Name, address and phone must match the Google Business Profile exactly.
4. **Search Console.** After launch, add the site in Google Search Console and Bing Webmaster Tools and submit
   `https://harwoodeventcenter.com/sitemap.xml`. Test the page at https://search.google.com/test/rich-results.

## Adding gallery photos and videos

Copy a block inside `<div class="masonry" id="gallery-grid">` in `index.html`.

Photo (save as .webp, ~1600px wide, plus a ~640px copy):
```html
<figure class="tile" data-type="photo" data-lightbox="gallery" data-src="img/gallery/nye-2026-01.webp" data-caption="New Year's Eve 2026">
  <button class="zoom" type="button" aria-label="View photo: New Year's Eve 2026"></button>
  <img src="img/gallery/nye-2026-01-640w.webp" width="640" height="427" loading="lazy" decoding="async" alt="Guests dancing under the LED wall at Harwood Event Center on New Year's Eve 2026">
  <figcaption class="tile__cap">New Year's Eve 2026</figcaption>
</figure>
```

Video (short MP4/H.264, under ~15 MB, with a poster image):
```html
<figure class="tile" data-type="video" data-lightbox="gallery" data-src="video/nye-recap.mp4" data-poster="img/gallery/nye-recap-poster.webp" data-caption="NYE 2026 recap">
  <button class="zoom" type="button" aria-label="Play video: NYE 2026 recap"></button>
  <video src="video/nye-recap.mp4" poster="img/gallery/nye-recap-poster.webp" muted loop playsinline preload="metadata"></video>
  <span class="tile__badge">Video</span><span class="tile__play" aria-hidden="true"></span>
  <figcaption class="tile__cap">NYE 2026 recap</figcaption>
</figure>
```
The Videos filter appears automatically once a video tile exists. For search, also add a `VideoObject`
to the JSON-LD for each video (name, description, thumbnailUrl, uploadDate, contentUrl).

Write alt text that says what's in the photo and includes "Harwood Event Center"; name files descriptively
(`harwood-event-center-nye-2026-dance-floor.webp`, not `IMG_4021.webp`).

## Deploy (GitHub + Cloudflare)

1. In Cloudflare: **Workers & Pages → Create → Import a repository**, pick `harwood-event-center`.
   Leave the build command empty; the deploy command is `npx wrangler deploy`.
2. Every push to `main` redeploys. Add the custom domain under the Worker's **Settings → Domains & Routes**,
   and redirect `www` to the bare domain (or the reverse) so there's one canonical address.

Preview locally: `cd public && python3 -m http.server 8000`, then open http://localhost:8000.
