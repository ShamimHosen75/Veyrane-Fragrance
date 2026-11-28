import { Expand, Move3d, SprayCan, Unplug } from 'lucide-react';
import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { useReveal } from '@/components/animations/useReveal';
import { ProductImage } from '@/components/product/ProductImage';
import { SceneErrorBoundary } from '@/components/three/SceneErrorBoundary';
import type { BottleControls } from '@/components/three/Bottle';
import { Overlay } from '@/components/ui/Overlay';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { products } from '@/data/products';
import { useActiveProduct } from '@/hooks/useActiveProduct';
import { useDeviceProfile } from '@/hooks/useDeviceProfile';
import { useDragRotate, type DragState } from '@/hooks/useDragRotate';
import { useInView } from '@/hooks/useInView';
import { useLoading } from '@/stores/loadingStore';
import { useUi } from '@/stores/uiStore';

const ShowcaseCanvas = lazy(() => import('@/scenes/ShowcaseCanvas'));

const StaticFallback = () => {
  const { product } = useActiveProduct();
  return (
    <div className="absolute inset-0 flex items-center justify-center p-10">
      <ProductImage product={product} className="h-full w-auto object-contain" />
    </div>
  );
};

/** Section 09 — interactive 360° viewer with cap reveal, spray mist and fullscreen mode. */
export const ShowcaseSection = () => {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const profile = useDeviceProfile();
  const sceneFailed = useLoading((s) => s.sceneFailed);
  const { product } = useActiveProduct();
  const setActive = useUi((s) => s.setActiveProduct);
  const dir = useUi((s) => s.switchDirection);
  const viewerOpen = useUi((s) => s.viewerOpen);
  const setViewerOpen = useUi((s) => s.setViewerOpen);
  const [stageRef, nearView] = useInView<HTMLDivElement>('300px');
  const [mounted, setMounted] = useState(false);
  if (nearView && !mounted) setMounted(true);
  const controls = useMemo<BottleControls>(() => ({ capLift: 0 }), []);
  const dragState = useMemo<DragState>(() => ({ dragRotation: 0, dragVelocity: 0, dragging: false }), []);
  const drag = useDragRotate(dragState);
  const [capOpen, setCapOpen] = useState(false);
  const [spray, setSpray] = useState(0);
  const show3D = profile.webgl && !sceneFailed;

  const toggleCap = () => {
    const next = !capOpen;
    controls.capLift = next ? 1 : 0;
    setCapOpen(next);
  };
  const doSpray = () => {
    if (!capOpen) {
      controls.capLift = 1;
      setCapOpen(true);
      window.setTimeout(() => setSpray((s) => s + 1), 450);
    } else setSpray((s) => s + 1);
  };

  const toolbar = (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        className="chip hover:border-champagne/60"
        onClick={toggleCap}
        aria-pressed={capOpen}
      >
        <Unplug size={13} aria-hidden /> {capOpen ? 'Close cap' : 'Reveal cap'}
      </button>
      <button type="button" className="chip hover:border-champagne/60" onClick={doSpray} disabled={!show3D}>
        <SprayCan size={13} aria-hidden /> Spray
      </button>
      {show3D && (
        <button
          type="button"
          className="chip hover:border-champagne/60"
          onClick={() => setViewerOpen(true)}
          data-testid="open-viewer"
        >
          <Expand size={13} aria-hidden /> Fullscreen 3D
        </button>
      )}
    </div>
  );

  return (
    <section
      ref={ref}
      id="showcase"
      aria-labelledby="showcase-title"
      className="relative overflow-hidden bg-obsidian py-24 md:py-32"
    >
      <div className="container-luxe">
        <SectionHeading
          id="showcase-title"
          align="center"
          eyebrow="Interactive Showcase"
          title={
            <>
              Turn it. <em className="editorial gold-text">Open it.</em> Feel it.
            </>
          }
          intro="Drag to rotate the flacon through 360°, lift the crown, and release a fine mist."
        />

        <div
          data-reveal
          className="mt-12 flex flex-wrap justify-center gap-2"
          role="radiogroup"
          aria-label="Fragrance"
        >
          {products.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={p.id === product.id}
              onClick={() => setActive(p.id)}
              className={`chip transition-colors ${p.id === product.id ? 'border-champagne bg-champagne/15 text-gold' : 'hover:border-champagne/50'}`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: p.theme.bottleColor, boxShadow: `0 0 0 1px ${p.theme.metalColor}` }}
                aria-hidden
              />
              {p.shortName}
            </button>
          ))}
        </div>

        <div
          ref={stageRef}
          data-reveal
          className="relative mx-auto mt-8 h-[62svh] max-h-[720px] min-h-[420px] w-full max-w-5xl cursor-grab overflow-hidden rounded-[2px] border border-bronze-border/50 active:cursor-grabbing"
          style={{
            background: `radial-gradient(55% 60% at 50% 50%, ${product.theme.glowColor}66 0%, ${product.theme.backgroundColor} 75%)`,
            touchAction: 'pan-y',
          }}
          {...drag}
          aria-label={`${product.name} 3D viewer. Drag horizontally to rotate.`}
          role="img"
        >
          {show3D && mounted ? (
            <SceneErrorBoundary fallback={<StaticFallback />}>
              <Suspense fallback={<StaticFallback />}>
                <ShowcaseCanvas
                  product={product}
                  profile={profile}
                  active={nearView && !viewerOpen}
                  controls={controls}
                  sprayTrigger={spray}
                  switchDirection={dir}
                  drag={dragState}
                />
              </Suspense>
            </SceneErrorBoundary>
          ) : (
            <StaticFallback />
          )}
          <p className="pointer-events-none absolute left-1/2 top-5 flex -translate-x-1/2 items-center gap-2 text-[0.62rem] uppercase tracking-luxe text-ivory/60">
            <Move3d size={14} aria-hidden /> Drag to rotate 360°
          </p>
          <div className="absolute inset-x-0 bottom-5 px-4">{toolbar}</div>
        </div>
      </div>

      {show3D && (
        <Overlay
          open={viewerOpen}
          onClose={() => setViewerOpen(false)}
          title={`${product.name} — 3D viewer`}
          variant="fullscreen"
          className="bg-obsidian"
        >
          <div
            className="relative h-full min-h-[70svh]"
            style={{
              background: `radial-gradient(55% 60% at 50% 50%, ${product.theme.glowColor}55 0%, ${product.theme.backgroundColor} 75%)`,
            }}
          >
            {viewerOpen && (
              <SceneErrorBoundary fallback={<StaticFallback />}>
                <Suspense fallback={<StaticFallback />}>
                  <ShowcaseCanvas
                    product={product}
                    profile={profile}
                    active
                    controls={controls}
                    sprayTrigger={spray}
                    switchDirection={dir}
                    allowZoom
                    autoRotate={false}
                  />
                </Suspense>
              </SceneErrorBoundary>
            )}
            <p className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 text-center text-[0.62rem] uppercase tracking-luxe text-ivory/60">
              Drag to orbit · Pinch or scroll to zoom
            </p>
            <div className="absolute inset-x-0 bottom-6 px-4">{toolbar}</div>
          </div>
        </Overlay>
      )}
    </section>
  );
};
