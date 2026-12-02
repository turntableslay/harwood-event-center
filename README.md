# Harwood Event Center — website

One-page venue site for Harwood Event Center, 609 N. Harwood Street, Dallas, TX 75201.
Static HTML/CSS/JS served by a Cloudflare Worker (same setup as the MUSE site).

```
wrangler.jsonc        Cloudflare Worker config (serves ./public)
public/
  index.html          page content
  style.css           styles
  script.js           Tripleseat link, gallery list, menus, lightbox
  img/                venue photos, floor plan, logo
  img/gallery/        put past-event photos here
  video/              put past-event videos here
```

## Before launch

1. **Tripleseat form** — open `public/script.js` and set `TRIPLESEAT_URL` (line 13) to Harwood's
   own Tripleseat event request link. Every "Event Request" / "Book an Event" button uses it.
2. **Gallery** — add past-event photos to `public/img/gallery/` and videos to `public/video/`,
   then list them in the `GALLERY` array in `public/script.js`:
   ```js
   { type: 'photo', src: 'img/gallery/nye-2026-01.webp', caption: 'NYE 2026' },
   { type: 'video', src: 'video/nye-recap.mp4', poster: 'img/gallery/nye-poster.webp', caption: 'NYE recap' },
   ```
   The Videos filter button appears automatically once there's at least one video.
   Keep videos short MP4s (H.264), ideally under ~15 MB each.
3. **Domain** — update the canonical URL in `index.html` (`<link rel="canonical">`) if the
   domain isn't harwoodeventcenter.com.

## Deploy (GitHub + Cloudflare)

1. Create an empty GitHub repo (e.g. `harwood-event-center`) and push this folder to it.
2. In Cloudflare: **Workers & Pages → Create → Import a repository**, pick the repo.
   Leave the build command empty; the deploy command is `npx wrangler deploy`.
3. Every push to `main` redeploys. Add the custom domain under the Worker's **Settings → Domains & Routes**.

Preview locally: `cd public && python3 -m http.server 8000`, then open http://localhost:8000.
