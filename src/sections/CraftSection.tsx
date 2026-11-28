import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { ProductImage } from '@/components/product/ProductImage';
import { brand } from '@/config/brand';
import { useActiveProduct } from '@/hooks/useActiveProduct';
import { getDeviceProfile } from '@/hooks/useDeviceProfile';

const POINTS = [
  {
    n: '01',
    title: 'The Flacon',
    body: 'A softly squared body with shoulders that rise into the wings of our V emblem.',
  },
  {
    n: '02',
    title: 'The Crown',
    body: 'A finely ribbed metal cap over a polished collar — designed to be felt before it is seen.',
  },
  {
    n: '03',
    title: 'The Keepsake Box',
    body: 'A deep bronze presentation box with a hinged lid, made to be opened slowly.',
  },
];

/** Section 08 — packaging reveal: the box opens as you scroll (sticky, scrubbed, no scroll-jacking). */
export const CraftSection = () => {
  const ref = useRef<HTMLElement>(null);
  const { product } = useActiveProduct();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = getDeviceProfile().reducedMotion;
    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set('[data-lid]', { rotateX: -112, y: -30 });
        gsap.set('[data-rise]', { yPercent: -8, opacity: 1 });
        gsap.set('[data-rays]', { opacity: 1, scale: 1 });
        return;
      }
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
        defaults: { ease: 'none' },
      });
      tl.fromTo(
        '[data-craft-point]',
        { opacity: 0.25, x: -16 },
        { opacity: 1, x: 0, stagger: 0.25, duration: 0.3 },
        0,
      )
        .fromTo(
          '[data-lid]',
          { rotateX: 0, y: 0 },
          { rotateX: -112, y: -30, duration: 0.45, ease: 'power2.inOut' },
          0.1,
        )
        .fromTo('[data-rays]', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4 }, 0.25)
        .fromTo(
          '[data-rise]',
          { yPercent: 42, opacity: 0 },
          { yPercent: -8, opacity: 1, duration: 0.45, ease: 'power2.out' },
          0.35,
        )
        .fromTo('[data-box]', { rotateY: -14, rotateX: 8 }, { rotateY: 10, rotateX: 4, duration: 1 }, 0);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="craft" aria-labelledby="craft-title" className="relative h-[220svh] bg-[#0f0d0b]">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <div className="container-luxe grid items-center gap-10 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <p className="eyebrow mb-5 flex items-center gap-3">
              <span className="inline-block h-px w-8 bg-champagne/70" aria-hidden />
              Premium Craftsmanship
            </p>
            <h2 id="craft-title" className="display-lg">
              Made to be <em className="editorial gold-text">unwrapped</em>
            </h2>
            <ol className="mt-10 space-y-6">
              {POINTS.map((p) => (
                <li key={p.n} data-craft-point className="flex gap-5 border-t border-bronze-border/60 pt-5">
                  <span className="tabular pt-1.5 text-[0.65rem] tracking-wide2 text-champagne">{p.n}</span>
                  <span>
                    <span className="block font-display text-2xl">{p.title}</span>
                    <span className="mt-1 block max-w-md text-sm leading-relaxed text-taupe">{p.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="order-1 flex justify-center lg:order-2" aria-hidden>
            <div className="perspective relative h-[44svh] w-[min(72vw,360px)] md:h-[56svh]">
              <div
                data-rays
                className="absolute left-1/2 top-[38%] h-[140%] w-[160%] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(228,200,160,0.35),rgba(198,164,119,0.08)_55%,transparent)]"
              />
              <div data-box className="preserve-3d absolute inset-x-0 bottom-0 h-[58%]">
                {/* bottle rising from the box */}
                <div data-rise className="absolute inset-x-0 bottom-[38%] z-10 flex h-[150%] justify-center">
                  <ProductImage
                    product={product}
                    className="h-full w-auto object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.6)]"
                    sizes="300px"
                  />
                </div>
                {/* tray */}
                <div className="absolute inset-0 z-20 rounded-[3px] border border-[#5a4a38] bg-gradient-to-b from-[#2b241e] to-[#16120f] shadow-[inset_0_10px_30px_rgba(0,0,0,0.7),0_40px_60px_-20px_rgba(0,0,0,0.8)]">
                  <div className="absolute inset-x-[8%] top-0 h-[22%] rounded-b-[50%] bg-black/60 blur-md" />
                  <div className="absolute inset-x-0 bottom-[14%] flex justify-center">
                    <span className="font-brand text-sm font-medium uppercase tracking-luxe text-champagne/80">
                      Veyrane
                    </span>
                  </div>
                </div>
                {/* lid */}
                <div
                  data-lid
                  className="backface-hidden absolute inset-x-[-2%] top-[-6%] z-30 h-[34%] origin-top rounded-[3px] border border-[#6b5842] bg-gradient-to-br from-[#3a3027] via-[#241e19] to-[#15110e] shadow-[0_20px_40px_rgba(0,0,0,0.6)]"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <div className="flex h-full items-center justify-center gap-3">
                    <img
                      src={brand.logo.emblem}
                      alt=""
                      className="h-[58%] w-auto opacity-90"
                      loading="lazy"
                    />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-champagne/70 to-transparent" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
