# Veyrane — The Art of Scent

**Invisible Luxury. Unforgettable Presence.**

A single-page, immersive 3D fragrance storefront for **Veyrane Fragrance**. Customers explore five signature fragrances through a cinematic, scroll-driven WebGL experience, choose sizes, manage a bag, and request orders by **Cash on Delivery** or **WhatsApp**.

Frontend only: no backend, database, authentication, admin or payment gateway. All content lives in local TypeScript files.

## Highlights

- **Original procedural 3D flacon** (Three.js / React Three Fiber) whose shoulders echo the Veyrane V emblem: reflective glass, tinted liquid, printed label, polished collar, ribbed metal cap, studio lighting with no HDRI download.
- **Six scroll scenes** in one sticky viewport (Arrival → Craftsmanship → Essence → Collection → Desire → Experience), driven by GSAP ScrollTrigger without hijacking native scroll.
- **Dynamic fragrance switching**: the bottle spins, colours and lighting cross-fade, the label swaps, and the page theme follows.
- Collection grid with quick view, product details with size/quantity/live price, animated **notes pyramid**, scroll-driven **packaging reveal**, **360° viewer** with cap reveal, spray mist and fullscreen orbit, gift sets, reviews, story, FAQ and contact.
- **Shopping bag** (localStorage), **COD checkout** with validation, and **WhatsApp ordering** (`https://wa.me/<number>?text=…`) with copy fallbacks. No fake confirmations.
- Accessible overlays (focus trap, Escape, scroll lock), reduced-motion support, WebGL fallback images, consent-gated analytics, SEO + JSON-LD.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
npm run check        # typecheck + lint + unit tests + build
npm run test:e2e     # Playwright, desktop + mobile
```

## Configure the store

| What                                                        | Where                                          |
| ----------------------------------------------------------- | ---------------------------------------------- |
| Products, prices, sizes, notes, colours                     | `src/data/products.ts`                         |
| Bundles / reviews / FAQs                                    | `src/data/bundles.ts`, `reviews.ts`, `faqs.ts` |
| WhatsApp number, phone, email, socials, currency, analytics | `src/config/store.ts`                          |
| Delivery regions and charges                                | `src/config/shipping.ts`                       |
| Brand name, tagline, logo paths                             | `src/config/brand.ts`                          |

⚠️ The WhatsApp number (`8801XXXXXXXXX`), phone, email, prices, delivery charges and reviews are **placeholders / demonstration data**. See the launch checklist in [docs/PRODUCT_CONFIGURATION.md](docs/PRODUCT_CONFIGURATION.md).

## Stack

React 18 · TypeScript (strict) · Vite 6 · Tailwind CSS 3 · Three.js · React Three Fiber · drei · GSAP + ScrollTrigger · Motion · Zustand · Lucide · Vitest · Playwright · ESLint · Prettier · Vercel config.

## Structure

```
public/        branding/ (logo, emblem) · images/products (rendered from the 3D bottle) · favicon, robots, sitemap
references/    reference URL, screen recording, frame sheets, benchmark images (not deployed)
src/
  components/  layout · ui · product · three · animations · shopping · order
  sections/    the 11 page sections
  scenes/      ExperienceCanvas, ShowcaseCanvas, keyframes, shared scroll state, RenderStudio (dev)
  data/ config/ hooks/ stores/ utils/ lib/ types/ styles/
docs/          reference analysis, design system, animation plan, configuration, order workflow, QA, deployment
tests/         unit/ (Vitest) · e2e/ (Playwright)
scripts/       render-products.cjs (exports product images from the 3D studio)
```

## Documentation

- [Reference analysis](docs/REFERENCE_ANALYSIS.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Animation plan](docs/ANIMATION_PLAN.md)
- [Product configuration](docs/PRODUCT_CONFIGURATION.md)
- [Order workflow](docs/ORDER_WORKFLOW.md)
- [QA report](docs/QA_REPORT.md)
- [Deployment guide](docs/DEPLOYMENT_GUIDE.md)
