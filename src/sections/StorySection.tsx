import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { useReveal } from '@/components/animations/useReveal';
import { ProductImage } from '@/components/product/ProductImage';
import { brand } from '@/config/brand';
import { productById } from '@/data/products';
import { getDeviceProfile } from '@/hooks/useDeviceProfile';

/** Section 12 — Brand Story: editorial typography with layered parallax. No unverified history or origin claims. */
export const StorySection = () => {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || getDeviceProfile().reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((n) => {
        const speed = Number(n.dataset.parallax ?? 0.2);
        gsap.fromTo(
          n,
          { yPercent: speed * 40 },
          {
            yPercent: -speed * 40,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      });
      gsap.fromTo(
        '[data-story-word]',
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: { trigger: '[data-story-quote]', start: 'top 80%', end: 'bottom 45%', scrub: true },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  const quote =
    'It is an expression of individuality, a reflection of emotion, and an invisible signature that remains long after the moment has passed.';

  return (
    <section
      ref={ref}
      id="story"
      aria-labelledby="story-title"
      className="relative overflow-hidden bg-obsidian py-28 md:py-44"
    >
      <div
        aria-hidden
        data-parallax="0.4"
        className="pointer-events-none absolute -left-10 top-10 select-none font-brand font-semibold text-[38vw] leading-none text-ivory/[0.025] md:text-[26vw]"
      >
        V
      </div>
      <div className="container-luxe relative grid items-center gap-16 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p data-reveal className="eyebrow mb-6 flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-champagne/70" aria-hidden />
            Our Story
          </p>
          <h2 id="story-title" data-reveal className="display-lg">
            A Fragrance Is More <br className="hidden md:block" />
            Than a <em className="editorial gold-text">Scent.</em>
          </h2>
          <p
            data-story-quote
            className="mt-10 max-w-2xl font-display text-2xl font-normal leading-snug md:text-[2.1rem]"
          >
            {quote.split(' ').map((w, i) => (
              <span key={i} data-story-word className="inline-block pr-[0.25em]">
                {w}
              </span>
            ))}
          </p>
          <p data-reveal className="body-lg mt-10 max-w-lg">
            Veyrane was imagined around a single idea —{' '}
            <em className="font-display text-xl italic text-gold">{brand.tagline.toLowerCase()}</em> Each
            fragrance is a mood held in glass: quiet, assured and personal.
          </p>
        </div>
        <div className="relative h-[520px] md:h-[640px]" aria-hidden>
          <div
            data-parallax="0.15"
            className="absolute right-[8%] top-0 h-[78%] w-[62%] overflow-hidden border border-bronze-border/60 bg-[radial-gradient(70%_60%_at_50%_40%,#6b5236,#100e0c_75%)]"
          >
            <ProductImage
              product={productById('noir')}
              className="h-full w-full object-contain p-8"
              sizes="360px"
            />
          </div>
          <div
            data-parallax="0.45"
            className="absolute bottom-0 left-0 h-[52%] w-[48%] overflow-hidden border border-bronze-border/60 bg-[radial-gradient(70%_60%_at_50%_40%,#7a2238,#180a0e_75%)]"
          >
            <ProductImage
              product={productById('rouge')}
              className="h-full w-full object-contain p-6"
              sizes="260px"
            />
          </div>
          <img
            src={brand.logo.emblem}
            alt=""
            loading="lazy"
            data-parallax="0.7"
            className="absolute bottom-[18%] right-0 h-24 w-auto opacity-80 drop-shadow-[0_0_30px_rgba(198,164,119,0.35)]"
          />
        </div>
      </div>
    </section>
  );
};
