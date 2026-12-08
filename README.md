# Desi Vibes website

Live site: https://desivibes.pl · Admin (add events, artists, services, photos): https://desivibes.pl/admin

## How it fits together
- **site/** – the website (HTML, `app.js`, `styles.css`). Black & Gold design.
- **site/js/cms.js** – reads content from Sanity (free plan, 100 GB media). Upcoming events also come live from Fienta (organiser 22433).
- **studio/** – the admin app (Sanity Studio), built into `site/admin` on every deploy.
- **functions/** – Cloudflare Pages Functions: `/api/enquiry` saves form enquiries into the admin; `/admin/*` serves the admin app.
- **seed/** + **scripts/make-seed.mjs** – one-time copy of the old Wix CMS content.

## Hosting (Cloudflare Pages, free)
- Build command: `npm --prefix studio ci && npm --prefix studio run build`
- Build output directory: `site`
- Environment variable: `SANITY_WRITE_TOKEN` (Sanity token, Editor) – lets the website save enquiries.

## Sanity settings
- API → CORS origins: add `https://desivibes.pl`, `https://www.desivibes.pl` and the `*.pages.dev` address, each with **Allow credentials** on.
