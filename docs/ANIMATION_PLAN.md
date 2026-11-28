# Animation Plan

## Architecture

```
scroll ──► GSAP ScrollTrigger (scrub) ──► experienceState.progress (mutable, no React renders)
                                     └──► DOM panel timeline (autoAlpha / y)
R3F useFrame ──► poseAt(progress) keyframes ──► damped bottle/camera transforms
```

- One sticky viewport (`#top`, 640svh desktop / 560svh mobile) holds a single WebGL canvas. Native scrolling is never hijacked; sticky positioning provides the "pin".
- `src/scenes/keyframes.ts` defines desktop and mobile camera/bottle poses per progress value; values are smoothstep-interpolated then exponentially damped every frame.
- The canvas switches to `frameloop="never"` when the sticky stage is off-screen; the showcase canvas mounts lazily near the viewport.

## Scenes (progress ranges in `src/scenes/experienceState.ts`)

| #   | Scene             | Range     | 3D                                                                                                                                 | DOM                                                               |
| --- | ----------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 01  | The Arrival       | 0–0.14    | Bottle right, floating, slow auto-spin                                                                                             | Hero copy line-mask reveal after preloader, scroll cue            |
| 02  | The Craftsmanship | 0.14–0.34 | Camera dollies to cap/shoulder, rotates to 3/4                                                                                     | Three craft callouts, hairlines draw in                           |
| 03  | The Essence       | 0.34–0.52 | Ingredients (from product notes) orbit in                                                                                          | Notes chips                                                       |
| 04  | The Collection    | 0.52–0.80 | Scroll picks product; 1.7 s sine-eased 360° spin + slow colour/lighting cross-fade (interruptions continue from the current angle) | Name/tagline/description, swatches, prev/next (scroll to product) |
| 05  | The Desire        | 0.80–0.96 | Bottle moves left                                                                                                                  | Size, price, Add to Bag / COD / WhatsApp                          |
| 06  | The Experience    | 0.96–1    | Bottle lifts away                                                                                                                  | "Continue the journey" hand-off                                   |

## Other motion

| Element                   | Technique                                                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Preloader                 | GSAP: emblem blur-in, letter stagger, dust loop, real progress bar, clip-path wipe exit                                  |
| Section reveals           | `ScrollTrigger.batch` on `[data-reveal]` (one observer)                                                                  |
| Product switch in details | Motion `AnimatePresence` directional slide/rotate/blur                                                                   |
| Collection cards          | Pointer-driven CSS 3D tilt + moving glow                                                                                 |
| Packaging reveal          | Sticky 220svh section; scrubbed lid `rotateX`, rays, bottle rise                                                         |
| 360° viewer               | Horizontal drag with inertia (keeps vertical scroll), cap lift, spray mist particles, fullscreen OrbitControls with zoom |
| Story                     | Parallax layers + word-by-word scrubbed opacity                                                                          |
| Drawer / dialogs / toast  | Motion presence transitions                                                                                              |

## Reduced motion

- CSS: all transitions/animations shortened to ~0.
- GSAP: hero/preloader entrance skipped, reveals skipped, packaging shown open, panel slides become fades.
- 3D: no float, no auto-rotate, no pointer parallax, no ingredients/sparkles, instant product switches, near-instant camera damping (camera still follows scroll position the user controls).

## Cleanup

Every GSAP use is wrapped in `gsap.context()` and reverted on unmount; listeners are removed in effect cleanups; Three materials/geometries are disposed (shared geometries cached once).
