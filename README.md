# Photography Portfolio

An editorial, gallery-grade photography portfolio built with **Next.js 15 (App Router)**, **TypeScript**, and **Tailwind CSS v4**, configured for zero-config deployment on **Vercel**.

## Highlights

- **Darkroom & Daylight viewing modes** with persisted preference (`localStorage`).
- **Full-bleed parallax hero** with subtle Ken Burns motion and direct plate inspection.
- **Filterable Selected Works archive** (`All`, `Landscape`, `Architecture`, `Portrait`, `Street`, `Monochrome`) with **Masonry**, **Grid**, and **Index List** views.
- **Full-screen darkroom lightbox** with keyboard navigation (`←` / `→`, `Esc`), click-to-zoom cursor panning (`Z`), thumbnail strip, and toggleable EXIF metadata drawer (`I`).
- **Featured Visual Essays** rendered as asymmetric magazine spreads.
- **About, Exhibitions & Kit** tabbed editorial profile.
- **Booking / Print Inquiry form** backed by `/api/contact` with built-in validation and optional live email delivery via Resend.
- **Vercel & SEO ready**: Next.js Image Optimization (AVIF/WebP), OpenGraph/Twitter metadata, `sitemap.xml`, `robots.txt`, and security/cache headers in `next.config.ts`.

## Customizing Your Profile

1. **Edit profile text, socials, exhibitions, gear, and photo metadata** in [`src/data/portfolio.ts`](src/data/portfolio.ts).
2. **Swap photographs** by placing your high-resolution images inside `public/images/` and updating the `src` paths in `src/data/portfolio.ts`.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploying to Vercel

### Option A: Vercel Dashboard (GitHub / GitLab / Bitbucket)
1. Push this repository to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Vercel automatically detects Next.js — click **Deploy**.

### Option B: Vercel CLI
```bash
npx vercel
npx vercel --prod
```

### Optional Environment Variables (Vercel Project Settings)
Copy `.env.example` for reference:
- `NEXT_PUBLIC_SITE_URL` — your production custom domain for canonical SEO & sitemap URLs.
- `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` — enable live email delivery from the `/api/contact` inquiry form via [Resend](https://resend.com).
