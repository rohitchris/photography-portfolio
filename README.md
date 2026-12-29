# FooDelicious — Live Google Photos Archive

An editorial photography archive for **FooDelicious: True testament to the tried & tasted!**, built with **Next.js 15 (App Router)**, **TypeScript**, and **Tailwind CSS v4**. Every photo streams live from a shared Google Photos album — **zero local image downloads required**.

## Highlights

- **Live Google Photos integration** (`src/lib/googlePhotos.ts`) that fetches the full shared album (all pages via `batchexecute` pagination), caches metadata with Next.js Data Cache (1-hour revalidation), and streams images straight from Google's CDN (`lh3.googleusercontent.com`) at optimal sizes (`=w240`, `=w1200`, `=w2048`).
- **Zero duplicated storage**: no photos are downloaded into `public/images/`.
- **Smart archive browsing**: filter by **Year** or **Orientation** (`Wide`, `Portrait`, `Square`), switch between **Masonry**, **Grid**, and **Index List** views, and load plates progressively so 900+ photos stay snappy.
- **Full-screen darkroom lightbox**: keyboard navigation (`←` / `→`, `Esc`), click-to-zoom cursor panning (`Z`), windowed thumbnail strip, honest frame metadata (resolution, aspect ratio, file size, capture date/time, camera when present), and direct **Open in Google Photos** link.
- **Chronological Archive Chapters**: automatically grouped from the album's capture years.
- **Darkroom & Daylight themes** with persisted preference (`localStorage`).
- **Vercel & SEO ready**: dynamic OpenGraph metadata using the live album cover photo, `sitemap.xml`, `robots.txt`, and `/api/album` cached JSON endpoint.

## Configuration

Set the shared album link via environment variable (defaults to the configured FooDelicious album):

```bash
GOOGLE_PHOTOS_ALBUM_URL=https://photos.app.goo.gl/FC5sOcx0PnK6lSE52
```

See [`.env.example`](.env.example) for optional email forwarding (`RESEND_API_KEY`) and custom domain (`NEXT_PUBLIC_SITE_URL`) settings.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.
