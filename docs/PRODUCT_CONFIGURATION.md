# Product & Store Configuration

All content is local TypeScript — no backend, database or API. Edit these files and rebuild.

| File                         | Contents                                                                                            |
| ---------------------------- | --------------------------------------------------------------------------------------------------- |
| `src/data/products.ts`       | The five fragrances (DEMONSTRATION data)                                                            |
| `src/data/collections.ts`    | Collection grouping/order                                                                           |
| `src/data/bundles.ts`        | Gift sets                                                                                           |
| `src/data/fragranceNotes.ts` | Pyramid layer copy                                                                                  |
| `src/data/reviews.ts`        | Reviews (currently SAMPLE copy)                                                                     |
| `src/data/faqs.ts`           | FAQ questions and answers                                                                           |
| `src/config/brand.ts`        | Brand name, tagline, logo paths, domain                                                             |
| `src/config/store.ts`        | WhatsApp number, phone, email, address, currency, socials, order instructions, analytics IDs, flags |
| `src/config/shipping.ts`     | Delivery regions, charges (`null` = to be confirmed), free-delivery threshold                       |

## Product fields

`id, slug, name, shortName, tagline, description, category, gender, family, variants[], defaultVariantId, image, imageAlt, modelPath?, theme{bottleColor, liquidDeep, metalColor, labelColor, labelInk, backgroundColor, glowColor, textColor, accentColor}, lightingPreset, topNotes[], heartNotes[], baseNotes[], availability, mood[]`

Every product uses a dark `theme.backgroundColor` so the whole site stays on the dark luxury palette (BLANC included: ivory bottle, dark pearl-graphite stage). To retune a product's stage, change `backgroundColor` (page/stage/viewer backdrop) and `glowColor` (soft light pool behind the bottle) in `src/data/products.ts`; keep `textColor` light so copy stays readable.

Variants: `{ id: '50ml', sizeMl: 50, price, salePrice?, available }`. Only configured sizes are shown. `salePrice` must be lower than `price` (shown as a strike-through).

`availability`: `in-stock | limited | pre-order | out-of-stock` (out-of-stock disables ordering buttons).

## Validation

`src/utils/validateCatalogue.ts` checks duplicate ids, missing variants/defaults, invalid prices/sale prices, hex colours, empty note layers, bundle references, review references, shipping defaults and the WhatsApp number format. It runs:

- in development on startup (console warning), and
- in the unit test suite (`npm test`) — the build pipeline fails if the catalogue is invalid.

## Images

Product images in `public/images/products/` are rendered from the same 3D bottle:

```bash
npm run dev            # port 5173
node scripts/render-products.cjs   # writes <id>.webp, <id>-480.webp and images/og-veyrane.jpg
```

To use real photography instead, replace the files keeping the names (960×1200 WebP + 480×600 `-480` variant, transparent background recommended).

## Adding a GLB model

`modelPath` is reserved for a supplied GLB (place it in `public/models/`). The procedural bottle is used when no model is provided. If you add one, load it with drei `useGLTF` inside `Bottle.tsx` and keep the material-colour animation on its meshes.

## Before launch — checklist

- [ ] Replace `whatsappNumber`, `businessPhone`, `email`, `address`, socials in `store.ts`; set `contactDetailsVerified: true`.
- [ ] Approve or replace all prices/notes/descriptions; set `pricingApproved: true`.
- [ ] Replace delivery charges in `shipping.ts`.
- [ ] Replace sample reviews with genuine approved reviews and set `reviewsAreSamples: false`, or set `showReviews: false`.
- [ ] Confirm the FAQ answers marked `[CONFIRM]` (delivery time, returns).
- [ ] Optionally add GA4 / GTM / Meta Pixel IDs (consent banner appears automatically).
