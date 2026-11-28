# Design System

**Philosophy:** Cinematic Luxury × Immersive 3D × Modern Perfumery — warm, low-key lighting, controlled metallic accents, generous negative space, editorial type.

## Colour

| Token              | Hex       | Tailwind        | Use                              |
| ------------------ | --------- | --------------- | -------------------------------- |
| Obsidian Black     | `#13110F` | `obsidian`      | Page base                        |
| Smoked Bronze      | `#26211D` | `bronze`        | Raised surfaces                  |
| Antique Champagne  | `#C6A477` | `champagne`     | Accents, eyebrows, focus         |
| Soft Metallic Gold | `#E4C8A0` | `gold`          | Highlights, hover, CTAs          |
| Silk Ivory         | `#F5EEE5` | `ivory`         | Text on dark; Reviews background |
| Midnight Burgundy  | `#542A38` | `burgundy`      | Sample-content label, accents    |
| Muted Taupe        | `#B5A89A` | `taupe`         | Secondary text                   |
| Dark Bronze Border | `#3E352B` | `bronze-border` | Hairlines, card borders          |

Per-product theme colours live in `src/data/products.ts` (`theme`) and are mirrored at runtime into CSS variables `--p-bg`, `--p-glow`, `--p-text`, `--p-accent` (see `ThemeSync.tsx`), so the experience background, glow and text colour transition with the selected fragrance.

Gold is used as a gradient (`.btn-gold`, `.gold-text`) with a restrained highlight — never flat yellow, never neon.

## Typography

| Role              | Font                     | Notes                                                        |
| ----------------- | ------------------------ | ------------------------------------------------------------ |
| Headlines         | Playfair Display 500–600 | `.display-xl/.display-lg/.display-md`, fluid `clamp()` sizes |
| Editorial accents | Playfair Display italic  | `.editorial` gold words, taglines                            |
| Brand capitals    | Cinzel 500–700           | `font-brand`: giant product word, preloader, bottle label    |
| Body & UI         | Jost Variable            | Uppercase micro-labels use `tracking-luxe` (0.32em)          |
| Fallback          | Montserrat → system sans |                                                              |

Fonts are self-hosted via `@fontsource` (no third-party font requests), loaded with `font-display: swap`.

## Components

- **Buttons:** `.btn-gold` (primary, Cash on Delivery), `.btn-outline` (secondary), `.btn-whatsapp` (transparent, green border + WhatsApp glyph), `.icon-btn` (round, 44 px).
- Minimum touch target 44–48 px; refined 3 px radii (no pill-heavy UI except chips).
- **Chips** for filters/selectors, **hairlines** instead of heavy cards.
- **Overlay** shell for drawer / dialog / fullscreen with focus trap, Escape, scroll lock.
- Grain overlay on the pinned experience for a filmic texture.

## Motion principles

- Easing `cubic-bezier(0.22, 1, 0.36, 1)` (`ease-luxe`) / GSAP `expo.out`.
- Only transform/opacity/filter animated; scrubbed timelines follow native scroll.
- Everything has a `prefers-reduced-motion` path (see ANIMATION_PLAN.md).

## Avoided on purpose

Generic template layouts, rounded-card grids, glassmorphism stacks, neon gradients, cheap flat gold, repetitive section layouts (each section uses a different composition: sticky stage, card grid, split carousel, pyramid, sticky box, viewer, light editorial carousel, parallax collage, sticky-heading accordion).
