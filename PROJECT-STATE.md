# Dye Monkey: project state

Hand-dyed bags, cushions, lamp covers and resortwear shop with Razorpay checkout and an admin panel at /admin.

## Stack and services
- Vite + React shop, Express API as one Vercel function (`api/index.js`).
- Supabase Postgres (project `supabase-lightBlue-door`, us-east-1, free plan via Vercel Marketplace), reached only from the server with the service key.
- Razorpay (checkout, verify, webhook), Resend email and Shiprocket are optional.

## URLs
- Live: https://dyemonkey.vercel.app (no custom domain yet)
- Health: /api/health

## Decisions
- 2027-01-01 (Reyhan): stay on Supabase, wake the existing project, add a daily ping so the free plan doesn't pause it.

## Open before launch
- Razorpay live keys and webhook secret (owner's KYC).
- Policy pages still have blanks; add a contact page.
- Custom domain; add it to CORS_ORIGINS and PUBLIC_SITE_URL, and replace dyemonkey.vercel.app in index.html (og tags), robots.txt and sitemap.xml.
- Set stock per piece and the shipping fee in Admin.

## Last changes
- 2027-01-01: speed and polish branch site-speed-polish: self-hosted fonts, hero load sequence, share image, favicon, robots/sitemap, cache headers (preview, not merged).
- 2027-01-01: daily Vercel schedule `keep-database-awake` calls GET /api/catalog at 03:30 UTC (9:00 AM IST), which reads the database.
- 2027-01-01: database woken; Dec 24 hardening migration applied.
- 2026-12-24: security headers, cookie sessions, rate limits, legal page drafts (#1).
