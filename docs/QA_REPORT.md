# QA Report

Date: 2026-11-28 · Environment: Linux container, Node 22, headless Chromium (Playwright 1.63) with **SwiftShader software WebGL**.

## Automated checks (all executed)

| Check                                           | Command             | Result                                                        |
| ----------------------------------------------- | ------------------- | ------------------------------------------------------------- |
| Type-check (strict, `noUncheckedIndexedAccess`) | `npm run typecheck` | ✅ 0 errors                                                   |
| Lint                                            | `npm run lint`      | ✅ 0 errors / 0 warnings                                      |
| Unit tests                                      | `npm test`          | ✅ 40 / 40 passed (5 files)                                   |
| Production build                                | `npm run build`     | ✅ built; 3D chunks lazy, not modulepreloaded                 |
| End-to-end                                      | `npm run test:e2e`  | ✅ 32 / 32 passed (16 scenarios × desktop 1440×900 + Pixel 7) |

### Unit coverage

Pricing (sale prices, clamping, bag resolution against config, configured sizes only, subtotal/delivery/total, "to be confirmed" delivery, bundles and savings), WhatsApp (URL format + `encodeURIComponent`, number sanitising, single-product, bag and COD messages, TBC delivery), validation (BD phone formats, required fields, address completeness, region, empty bag), bag store (merge, unknown items, limits, size change merge, localStorage persistence, clear), catalogue validation, ingredient mapping, placeholder WhatsApp number.

### E2E scenarios

Page structure, all 11 sections, title/canonical/OG/JSON-LD · no horizontal overflow and no console errors after scrolling the whole page · 3D canvas mounts · anchor navigation (desktop nav + mobile menu) · product switching via arrows/thumbnails with live price on size + quantity · BLANC shows only its 2 configured sizes · notes pyramid follows product + layer · bag add / qty / size change / region / reload persistence / remove / clear-with-confirm · bag WhatsApp link content · COD validation errors + focus, phone validation, delivery area, notes, generated WhatsApp message, exact "details are ready" copy, no "successfully placed", bag kept · buy-now COD uses selected size and qty · single-product WhatsApp message · **WebGL disabled → image fallback** · **reduced motion** · dialog Escape + focus return · sample-review label.

## Lab performance (measured, not field data)

Measured on the production build via `vite preview` with PerformanceObserver:

| Profile                                    | LCP    | CLS   | Click → next paint (bag) |
| ------------------------------------------ | ------ | ----- | ------------------------ |
| Desktop 1440×900, no throttling            | 2.20 s | 0.018 | 214 ms                   |
| Pixel 7, 4× CPU + ~1.6 Mbps/150 ms network | 1.37 s | 0.016 | 164 ms                   |

Targets: LCP ≤ 2.5 s ✅ · CLS ≤ 0.1 ✅ · INP ≤ 200 ms — borderline on desktop **in this software-rendered environment**, where WebGL runs on the CPU and competes with the main thread. Re-measure on real hardware (Lighthouse / Vercel Speed Insights) after deployment.

Bundle (gzip): app 39 kB, vendor 88 kB, GSAP 45 kB initial; Three.js 177 kB + R3F/drei 68 kB lazy.

## Manual visual QA

Screenshots reviewed at 1440×900 and 412×839 for every experience scene and section. Fixes made during QA: camera framing, glass material (switched from transmission to a reflective transparent shell so it composites correctly over the themed backdrop), mobile hero/bottle overlap (scrim + mobile keyframes), progress indicator overlap, review carousel first-card clipping, mobile order bar hidden inside the pinned experience, chunk split so 3D is not preloaded (and a chunk-cycle runtime error found and fixed by the e2e run).

## Known limitations / follow-ups

- WebGL rendering verified only with software rendering; check colour/lighting and frame rate on real iOS/Android/desktop GPUs.
- Browser coverage: Chromium only (Firefox/WebKit not installed in this environment).
- Product images are renders of the procedural bottle; swap in photography or a supplied GLB when available.
- Business details, prices, delivery charges, return policy and reviews are placeholders until supplied by Veyrane.
