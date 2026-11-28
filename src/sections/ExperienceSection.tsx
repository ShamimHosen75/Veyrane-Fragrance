import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ChevronLeft, ChevronRight, ShoppingBag, Truck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { WhatsAppOrderLink } from '@/components/order/WhatsAppOrderLink';
import { ProductImage } from '@/components/product/ProductImage';
import { SceneErrorBoundary } from '@/components/three/SceneErrorBoundary';
import { Price } from '@/components/ui/Price';
import { SizeSelector } from '@/components/ui/SizeSelector';
import { products } from '@/data/products';
import { useActiveProduct } from '@/hooks/useActiveProduct';
import { useDeviceProfile } from '@/hooks/useDeviceProfile';
import { useDragRotate } from '@/hooks/useDragRotate';
import { useInView } from '@/hooks/useInView';
import { useOrderActions } from '@/hooks/useOrderActions';
import { useSiteLoaded } from '@/hooks/useSiteLoaded';
import { track } from '@/lib/analytics';
import { useLoading } from '@/stores/loadingStore';
import { useUi } from '@/stores/uiStore';
import { COLLECTION_SCENE, experienceState, SCENES } from '@/scenes/experienceState';
import { unitPrice } from '@/utils/pricing';
import { singleProductMessage } from '@/utils/whatsapp';

gsap.registerPlugin(ScrollTrigger);

const ExperienceCanvas = lazy(() => import('@/scenes/ExperienceCanvas'));

const productIndexAt = (p: number) => {
  const { start, end } = COLLECTION_SCENE;
  const t = (p - start) / (end - start);
  return Math.min(products.length - 1, Math.max(0, Math.floor(t * products.length)));
};

const CRAFT_POINTS = [
  {
    title: 'The Silhouette',
    body: 'Shoulders that rise into the wings of the Veyrane V — a flacon drawn from our emblem.',
  },
  {
    title: 'The Glass',
    body: 'Heavy, clear glass that holds the colour of each fragrance like light in amber.',
  },
  {
    title: 'The Crown',
    body: 'A finely ribbed metal cap and polished collar, cool and weighted in the hand.',
  },
];

const Fallback = () => {
  const { product } = useActiveProduct();
  return (
    <div className="absolute inset-0 flex items-start justify-center pt-[12svh] md:items-center md:justify-end md:pr-[12vw] md:pt-0">
      <ProductImage
        product={product}
        eager
        className="h-[46svh] w-auto animate-[float-slow_6s_ease-in-out_infinite] object-contain drop-shadow-[0_40px_60px_rgba(0,0,0,0.6)] md:h-[72svh]"
      />
    </div>
  );
};

/**
 * Scenes 01–06: one sticky viewport, one WebGL canvas, one scrubbed GSAP timeline.
 * Native scrolling is never hijacked — the timeline simply follows scroll position.
 */
export const ExperienceSection = () => {
  const profile = useDeviceProfile();
  const section = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [stickyRef, stickyVisible] = useInView<HTMLDivElement>('0px');
  const siteLoaded = useSiteLoaded();
  const sceneFailed = useLoading((s) => s.sceneFailed);
  const failScene = useLoading((s) => s.failScene);
  const activeId = useUi((s) => s.activeProductId);
  const setActiveProduct = useUi((s) => s.setActiveProduct);
  const selectVariant = useUi((s) => s.selectVariant);
  const { product, variant } = useActiveProduct();
  const { addToBag, buyNowCod } = useOrderActions();
  const drag = useDragRotate(experienceState);
  const lastIndex = useRef(-1);

  useEffect(() => {
    if (!profile.webgl) failScene();
  }, [profile.webgl, failScene]);

  // Scroll → progress, scene index, collection product
  useLayoutEffect(() => {
    const el = section.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          scrub: profile.reducedMotion ? true : 0.6,
          onUpdate: (self) => {
            const p = self.progress;
            experienceState.progress = p;
            const idx = SCENES.findIndex((s) => p >= s.start && p < s.end);
            setSceneIndex(idx === -1 ? SCENES.length - 1 : idx);
            if (p >= COLLECTION_SCENE.start && p < COLLECTION_SCENE.end) {
              const pi = productIndexAt(p);
              if (pi !== lastIndex.current) {
                lastIndex.current = pi;
                const next = products[pi]!;
                if (useUi.getState().activeProductId !== next.id) {
                  setActiveProduct(next.id);
                  track('switch_product', { item_id: next.id, source: 'scroll' });
                }
              }
            } else lastIndex.current = -1;
          },
        },
      });
      const y = profile.reducedMotion ? 0 : 40;
      // Each panel: fade/slide in at scene start, out at scene end. Timeline length = 1 (= progress).
      tl.set({}, {}, 1);
      tl.to('[data-scene="arrival"]', { autoAlpha: 0, y: -y, duration: 0.05 }, 0.09);
      tl.to('[data-scroll-cue]', { autoAlpha: 0, duration: 0.03 }, 0.02);
      SCENES.slice(1).forEach((s) => {
        const sel = `[data-scene="${s.id}"]`;
        tl.fromTo(sel, { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration: 0.045 }, s.start + 0.005);
        if (s.id !== 'experience') tl.to(sel, { autoAlpha: 0, y: -y, duration: 0.04 }, s.end - 0.035);
      });
      // craft callouts draw in
      tl.fromTo('[data-craft-line]', { scaleX: 0 }, { scaleX: 1, stagger: 0.02, duration: 0.05 }, 0.16);
      // giant word drifts
      tl.fromTo('[data-giant]', { xPercent: 6 }, { xPercent: -6, duration: 1 }, 0);
    }, el);
    return () => ctx.revert();
  }, [profile.reducedMotion, setActiveProduct]);

  // Hero entrance once the preloader hands over
  useEffect(() => {
    if (!siteLoaded || profile.reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.from('[data-hero-line]', { yPercent: 110, duration: 1.4, stagger: 0.12, ease: 'expo.out' });
      gsap.from('[data-hero-fade]', {
        opacity: 0,
        y: 24,
        duration: 1.2,
        stagger: 0.1,
        delay: 0.35,
        ease: 'expo.out',
      });
    }, section);
    return () => ctx.revert();
  }, [siteLoaded, profile.reducedMotion]);

  // Pointer parallax (desktop)
  useEffect(() => {
    if (profile.isTouch) return;
    const onMove = (e: PointerEvent) => {
      experienceState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      experienceState.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [profile.isTouch]);

  /** Scroll so that the collection scene shows product `i`. */
  const goToProduct = useCallback(
    (i: number) => {
      const el = section.current;
      const n = products.length;
      const idx = ((i % n) + n) % n;
      const target = products[idx]!;
      if (!el) return setActiveProduct(target.id);
      const scrollable = el.offsetHeight - window.innerHeight;
      const { start, end } = COLLECTION_SCENE;
      const p = start + ((idx + 0.5) / n) * (end - start);
      const top = el.getBoundingClientRect().top + window.scrollY + p * scrollable;
      window.scrollTo({ top, behavior: profile.reducedMotion ? 'auto' : 'smooth' });
      track('switch_product', { item_id: target.id, source: 'collection-scene' });
    },
    [profile.reducedMotion, setActiveProduct],
  );

  const activeIndex = products.findIndex((p) => p.id === activeId);
  const show3D = profile.webgl && !sceneFailed;

  return (
    <section
      id="top"
      ref={section}
      className="relative"
      style={{ height: profile.isMobile ? '560svh' : '640svh' }}
      aria-label="Veyrane — The Art of Scent"
    >
      <div
        ref={(n) => {
          (sticky as React.MutableRefObject<HTMLDivElement | null>).current = n;
          (stickyRef as React.MutableRefObject<HTMLDivElement | null>).current = n;
        }}
        className="grain sticky top-0 h-[100svh] w-full overflow-hidden transition-[background-color,color] duration-[1600ms] ease-luxe"
        style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-text)' }}
        onKeyDown={(e) => {
          if (sceneIndex !== 3) return;
          if (e.key === 'ArrowRight') goToProduct(activeIndex + 1);
          if (e.key === 'ArrowLeft') goToProduct(activeIndex - 1);
        }}
      >
        {/* Ambient light pool */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-opacity duration-[1600ms]"
          style={{
            background:
              'radial-gradient(60% 55% at 70% 55%, color-mix(in srgb, var(--p-glow) 55%, transparent) 0%, transparent 70%), radial-gradient(40% 30% at 70% 92%, color-mix(in srgb, var(--p-glow) 35%, transparent) 0%, transparent 70%)',
          }}
        />
        {/* Giant product word */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <div data-giant className="whitespace-nowrap">
            <AnimatePresence mode="wait">
              <motion.span
                key={product.id}
                initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -40, filter: 'blur(8px)' }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                className="block font-brand font-semibold text-[34vw] leading-none md:text-[24vw]"
                style={{ color: 'color-mix(in srgb, var(--p-text) 6%, transparent)' }}
              >
                {product.shortName}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        {/* 3D stage */}
        <div
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
          style={{ touchAction: 'pan-y' }}
          {...drag}
          aria-hidden
        >
          {show3D ? (
            <SceneErrorBoundary fallback={<Fallback />}>
              <Suspense fallback={<Fallback />}>
                <ExperienceCanvas profile={profile} active={stickyVisible} />
              </Suspense>
            </SceneErrorBoundary>
          ) : (
            <Fallback />
          )}
        </div>

        {/* Mobile legibility scrim under the copy */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] md:hidden"
          style={{
            background:
              'linear-gradient(to top, var(--p-bg) 30%, color-mix(in srgb, var(--p-bg) 70%, transparent) 65%, transparent)',
          }}
        />

        {/* ───────── Scene 01 — The Arrival (hero) ───────── */}
        <div data-scene="arrival" className="pointer-events-none absolute inset-0">
          <div className="container-luxe flex h-full flex-col justify-end pb-[13svh] md:justify-center md:pb-0">
            <div className="pointer-events-auto max-w-[640px]">
              <p data-hero-fade className="eyebrow mb-6" style={{ color: 'var(--p-accent)' }}>
                The Art of Fine Fragrance
              </p>
              <h1 className="display-xl">
                <span className="block overflow-hidden pb-[0.06em]">
                  <span data-hero-line className="block">
                    Some Things Are Seen.
                  </span>
                </span>
                <span className="block overflow-hidden pb-[0.08em]">
                  <span data-hero-line className="block italic gold-text">
                    Others Are Felt.
                  </span>
                </span>
              </h1>
              <p
                data-hero-fade
                className="body-lg mt-6 max-w-md"
                style={{ color: 'color-mix(in srgb, var(--p-text) 75%, transparent)' }}
              >
                Discover a collection of extraordinary fragrances, crafted to express what words cannot.
              </p>
              <div data-hero-fade className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a href="#collection" className="btn-gold">
                  Explore the Collection
                </a>
                <a href="#notes" className="btn-outline" style={{ color: 'var(--p-text)' }}>
                  Discover Your Scent
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ───────── Scene 02 — The Craftsmanship ───────── */}
        <div data-scene="craft" className="pointer-events-none invisible absolute inset-0 opacity-0">
          <div className="container-luxe flex h-full flex-col justify-end pb-[9svh] md:justify-center md:pb-0">
            <div className="ml-auto max-w-sm md:mr-16 lg:mr-24">
              <p className="eyebrow mb-4" style={{ color: 'var(--p-accent)' }}>
                Scene 02 · The Craftsmanship
              </p>
              <h2 className="display-md">
                Shaped by the <em className="editorial gold-text">V</em>
              </h2>
              <ul className="mt-6 space-y-5 md:mt-8">
                {CRAFT_POINTS.map((c) => (
                  <li key={c.title} className="text-sm">
                    <span
                      data-craft-line
                      className="mb-3 block h-px w-16 origin-left"
                      style={{ background: 'var(--p-accent)' }}
                    />
                    <span className="font-display text-xl">{c.title}</span>
                    <p className="mt-1 hidden leading-relaxed opacity-70 sm:block">{c.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* ───────── Scene 03 — The Essence ───────── */}
        <div data-scene="essence" className="pointer-events-none invisible absolute inset-0 opacity-0">
          <div className="container-luxe flex h-full flex-col items-center justify-end pb-[10svh] text-center md:justify-between md:pb-[7svh] md:pt-[14svh]">
            <div>
              <p className="eyebrow mb-4" style={{ color: 'var(--p-accent)' }}>
                Scene 03 · The Essence
              </p>
              <h2 className="display-md max-w-xl">
                Ingredients become <em className="editorial">emotion</em>
              </h2>
            </div>
            <ul
              className="mt-6 flex max-w-3xl flex-wrap justify-center gap-2 md:gap-3"
              aria-label={`${product.name} notes`}
            >
              {[...product.topNotes, ...product.heartNotes, ...product.baseNotes].map((n) => (
                <li
                  key={n.name}
                  className="chip backdrop-blur-sm"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--p-accent) 45%, transparent)',
                    color: 'var(--p-text)',
                  }}
                >
                  {n.name}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ───────── Scene 04 — The Collection ───────── */}
        <div data-scene="collection" className="pointer-events-none invisible absolute inset-0 opacity-0">
          <div className="container-luxe flex h-full flex-col justify-end pb-[8svh] md:justify-center md:pb-0">
            <div className="pointer-events-auto max-w-md">
              <p className="eyebrow mb-4 flex items-center gap-3" style={{ color: 'var(--p-accent)' }}>
                Scene 04 · The Collection
                <span className="tabular tracking-normal opacity-70">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(products.length).padStart(2, '0')}
                </span>
              </p>
              <AnimatePresence mode="wait">
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  aria-live="polite"
                >
                  <p className="text-[0.7rem] uppercase tracking-wide2 opacity-60">
                    {product.gender} · {product.family}
                  </p>
                  <h2 className="mt-2 font-display text-5xl font-semibold md:text-6xl">{product.name}</h2>
                  <p
                    className="mt-2 font-editorial text-xl italic md:text-2xl"
                    style={{ color: 'var(--p-accent)' }}
                  >
                    {product.tagline}
                  </p>
                  <p className="mt-4 hidden max-w-sm text-sm leading-relaxed opacity-75 sm:block">
                    {product.description}
                  </p>
                </motion.div>
              </AnimatePresence>
              <div className="mt-6 flex items-center gap-4">
                <button
                  type="button"
                  className="icon-btn"
                  style={{ color: 'var(--p-text)' }}
                  onClick={() => goToProduct(activeIndex - 1)}
                  aria-label="Previous fragrance"
                >
                  <ChevronLeft size={18} />
                </button>
                <div className="flex gap-2.5" role="tablist" aria-label="Choose a fragrance">
                  {products.map((p, i) => (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={p.id === activeId}
                      aria-label={p.name}
                      onClick={() => goToProduct(i)}
                      className={`h-7 w-7 rounded-full border-2 transition-transform duration-300 ${p.id === activeId ? 'scale-110 border-gold' : 'border-transparent hover:scale-105'}`}
                      style={{
                        background: `radial-gradient(circle at 35% 30%, ${p.theme.glowColor}, ${p.theme.bottleColor} 55%, ${p.theme.liquidDeep})`,
                      }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  style={{ color: 'var(--p-text)' }}
                  onClick={() => goToProduct(activeIndex + 1)}
                  aria-label="Next fragrance"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ───────── Scene 05 — The Desire ───────── */}
        <div data-scene="desire" className="pointer-events-none invisible absolute inset-0 opacity-0">
          <div className="container-luxe flex h-full flex-col justify-end pb-[5svh] md:justify-center md:pb-0">
            <div
              className="pointer-events-auto ml-auto w-full max-w-md rounded-md border p-5 md:mr-14 lg:mr-20 backdrop-blur-md md:p-7"
              style={{
                borderColor: 'color-mix(in srgb, var(--p-accent) 30%, transparent)',
                background: 'color-mix(in srgb, var(--p-bg) 70%, transparent)',
              }}
            >
              <p className="eyebrow mb-2" style={{ color: 'var(--p-accent)' }}>
                Scene 05 · The Desire
              </p>
              <div className="flex items-end justify-between gap-4">
                <h2 className="font-display text-3xl md:text-4xl">{product.name}</h2>
                <Price
                  amount={unitPrice(variant)}
                  compareAt={variant.salePrice ? variant.price : undefined}
                />
              </div>
              <p className="mt-1 text-xs opacity-70">
                Top {product.topNotes[0]?.name} · Heart {product.heartNotes[0]?.name} · Base{' '}
                {product.baseNotes[0]?.name}
              </p>
              <div className="mt-4">
                <SizeSelector
                  variants={product.variants}
                  value={variant.id}
                  onChange={(id) => selectVariant(product.id, id)}
                  name={`desire-size-${product.id}`}
                  compact
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  className="btn-outline min-h-[44px] px-3"
                  style={{ color: 'var(--p-text)' }}
                  onClick={() => addToBag(product, variant, 1)}
                >
                  <ShoppingBag size={15} aria-hidden /> Add to Bag
                </button>
                <button
                  type="button"
                  className="btn-gold min-h-[44px] px-3"
                  onClick={() => buyNowCod(product, variant, 1)}
                >
                  <Truck size={15} aria-hidden /> COD
                </button>
                <div className="col-span-2">
                  <WhatsAppOrderLink
                    message={singleProductMessage(product, variant, 1)}
                    source="desire-scene"
                    className="btn-whatsapp min-h-[44px] w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ───────── Scene 06 — The Experience ───────── */}
        <div
          data-scene="experience"
          className="pointer-events-none invisible absolute inset-x-0 bottom-[6svh] opacity-0"
        >
          <div className="container-luxe flex flex-col items-center text-center">
            <p className="eyebrow" style={{ color: 'var(--p-accent)' }}>
              Scene 06 · The Experience
            </p>
            <p className="mt-3 font-display text-2xl italic">Continue the journey</p>
            <ArrowDown className="mt-3 animate-bounce" size={18} aria-hidden />
          </div>
        </div>

        {/* Scroll cue */}
        <div
          data-scroll-cue
          className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.62rem] uppercase tracking-luxe opacity-70 md:flex"
        >
          Scroll to discover
          <span className="block h-10 w-px overflow-hidden bg-current/20">
            <span className="block h-1/2 w-px animate-[float-slow_2s_ease-in-out_infinite] bg-current" />
          </span>
        </div>
        {!profile.isTouch && (
          <p className="pointer-events-none absolute bottom-6 right-6 hidden text-[0.62rem] uppercase tracking-luxe opacity-50 lg:block">
            Drag to turn the bottle
          </p>
        )}

        {/* Progress indicator */}
        <nav
          aria-label="Experience progress"
          className="absolute right-4 top-1/2 hidden -translate-y-1/2 md:block lg:right-8"
        >
          <ol className="flex flex-col gap-4">
            {SCENES.map((s, i) => (
              <li key={s.id} className="flex items-center justify-end gap-3">
                <span className="sr-only">{s.label}</span>
                <span
                  className={`block h-px transition-all duration-500 ${i === sceneIndex ? 'w-10' : 'w-4 opacity-40'}`}
                  style={{ background: i === sceneIndex ? 'var(--p-accent)' : 'currentColor' }}
                  aria-current={i === sceneIndex ? 'step' : undefined}
                />
              </li>
            ))}
          </ol>
        </nav>
        <div className="absolute inset-x-0 top-[var(--nav-h)] h-px md:hidden" aria-hidden>
          <div
            className="h-full origin-left transition-transform duration-300"
            style={{
              background: 'var(--p-accent)',
              transform: `scaleX(${(sceneIndex + 1) / SCENES.length})`,
            }}
          />
        </div>
      </div>
    </section>
  );
};
