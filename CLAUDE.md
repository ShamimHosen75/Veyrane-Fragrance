# CLAUDE.md — Veyrane Fragrance

Single-page 3D fragrance storefront. **Frontend only** — never add a backend, database, auth, admin, payment gateway or extra routes.

## Commands

- `npm run dev` / `npm run build` / `npm run preview`
- `npm run typecheck`, `npm run lint`, `npm test` (Vitest), `npm run test:e2e` (Playwright; builds and serves on :4173)
- `npm run check` = typecheck + lint + unit + build
- Product images: run dev server, then `node scripts/render-products.cjs`

## Rules

- All product/store content comes from `src/data/*` and `src/config/*`. Components must not hardcode products, prices or contact details.
- Prices are always recomputed from config (`resolveBag`); the bag stores ids + quantities only.
- WhatsApp links use `buildWhatsAppUrl` (`https://wa.me/<digits>?text=<encodeURIComponent>`). Never invent a real phone number; the placeholder is `8801XXXXXXXXX`.
- Never show "order placed/successful". After COD confirm the copy is exactly: "Your Cash on Delivery order details are ready. Please send the WhatsApp message to complete your order request."
- Reviews are sample content while `store.reviewsAreSamples` is true and must stay visibly labelled. Don't invent discounts, scarcity, history or performance claims.
- Analytics stay consent-gated; never send purchase events.
- Do not deploy publicly without the owner's authorisation.

## Architecture notes

- `ExperienceSection` = sticky stage + one R3F canvas + one scrubbed GSAP timeline. Scroll progress is written to the mutable `experienceState` (no React renders per frame); `keyframes.ts` maps progress → pose (separate desktop/mobile tables). Scene ranges live in `experienceState.ts` (`SCENES`).
- `Bottle.tsx` animates product switches internally (spin + colour lerp, label swap at half-turn). Geometry is cached in `bottleGeometry.ts`.
- 3D is lazy (`React.lazy`) and must never be statically imported from main code — keep `vite.config.ts` manualChunks so `three`/`r3f` are not modulepreloaded. Wrap canvases in `SceneErrorBoundary` with an image fallback.
- Every GSAP effect uses `gsap.context()` + revert. Respect `useDeviceProfile().reducedMotion` and `tier`.
- Overlays use `components/ui/Overlay.tsx` (focus trap, Escape, scroll lock).
- React 18: pass `inert` via `inertProps()`.
