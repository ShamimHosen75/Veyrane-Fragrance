# Deployment Guide

> The site has **not** been deployed. Deploy only after the launch checklist in `PRODUCT_CONFIGURATION.md` is complete.

## Requirements

- Node.js 20+ (built and tested on Node 22)
- Static hosting (no server code). Vercel config is included.

## Local

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build to dist/
npm run preview    # serve dist/ on http://localhost:4173
```

## Quality gates

```bash
npm run typecheck
npm run lint
npm test           # Vitest unit tests
npm run test:e2e   # Playwright (builds + previews automatically; desktop + Pixel 7)
npm run check      # typecheck + lint + unit + build
```

## Vercel

1. Import the GitHub repository in Vercel.
2. Framework preset: **Vite** (also set in `vercel.json`). Build command `npm run build`, output `dist`.
3. No environment variables are required. Analytics IDs live in `src/config/store.ts`.
4. Add the custom domain `veyrane.com` when ready; canonical URL, sitemap, robots and Open Graph URLs already point to `https://veyrane.com/` (change them in `index.html`, `public/robots.txt`, `public/sitemap.xml` and `src/config/brand.ts` if the domain differs).

`vercel.json` sets long-term immutable caching for hashed `/assets/*`, a week for `/branding` and `/images`, and basic security headers.

## Performance notes

- Initial JS (gzip): ~39 kB app + ~88 kB vendor (React, Motion, Zustand) + ~45 kB GSAP.
- The 3D stack (Three.js + R3F + drei, ~250 kB gzip) loads lazily after first paint and is never modulepreloaded.
- Product images are WebP with 480 w / 960 w variants. Fonts are self-hosted WOFF2.
- Device tiers (`useDeviceProfile`) lower DPR, segments, particles and shadows on mobile/low-memory devices; `?lowfx` forces the low tier for testing.
