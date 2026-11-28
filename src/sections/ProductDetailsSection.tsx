import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { useReveal } from '@/components/animations/useReveal';
import { ProductImage } from '@/components/product/ProductImage';
import { ProductPurchasePanel } from '@/components/product/ProductPurchasePanel';
import { products } from '@/data/products';
import { useActiveProduct } from '@/hooks/useActiveProduct';
import { useInView } from '@/hooks/useInView';
import { useSwipe } from '@/hooks/useSwipe';
import { track } from '@/lib/analytics';
import { useUi } from '@/stores/uiStore';

export const ProductDetailsSection = () => {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const { product, variant } = useActiveProduct();
  const setActive = useUi((s) => s.setActiveProduct);
  const next = useUi((s) => s.nextProduct);
  const prev = useUi((s) => s.prevProduct);
  const dir = useUi((s) => s.switchDirection);
  const swipe = useSwipe(next, prev);
  const [viewRef, inView] = useInView<HTMLDivElement>('-30%', false);

  useEffect(() => {
    if (inView) track('view_item', { item_id: product.id, source: 'product-details' });
  }, [inView, product.id]);

  const { theme } = product;
  return (
    <section
      ref={ref}
      id="product"
      aria-labelledby="product-title"
      className="relative overflow-hidden py-24 md:py-32"
      style={{ background: 'linear-gradient(180deg, #13110F 0%, #171310 100%)' }}
    >
      <div
        ref={viewRef}
        className="container-luxe grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-20"
      >
        {/* Stage */}
        <div data-reveal>
          <div
            className="relative aspect-[4/5] overflow-hidden rounded-[2px] border border-bronze-border/60 transition-[background] duration-1000 sm:aspect-square lg:aspect-[4/5]"
            style={{
              background: `radial-gradient(65% 55% at 50% 45%, ${theme.glowColor} 0%, ${theme.backgroundColor} 72%)`,
            }}
            {...swipe}
            tabIndex={0}
            role="group"
            aria-roledescription="carousel"
            aria-label={`${product.name} — use left and right arrow keys to change fragrance`}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') next();
              if (e.key === 'ArrowLeft') prev();
            }}
          >
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-[12%] mx-auto h-6 w-1/2 rounded-[50%] bg-black/50 blur-xl"
            />
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.div
                key={product.id}
                custom={dir}
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: d * 120, rotate: d * 6, filter: 'blur(6px)' }),
                  center: { opacity: 1, x: 0, rotate: 0, filter: 'blur(0px)' },
                  exit: (d: number) => ({ opacity: 0, x: d * -120, rotate: d * -6, filter: 'blur(6px)' }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 flex items-center justify-center p-10"
              >
                <ProductImage
                  product={product}
                  className="h-full w-auto object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.55)]"
                  sizes="(max-width: 1024px) 80vw, 40vw"
                />
              </motion.div>
            </AnimatePresence>
            <button
              type="button"
              className="icon-btn absolute left-4 top-1/2 -translate-y-1/2 bg-obsidian/40 backdrop-blur"
              onClick={prev}
              aria-label="Previous fragrance"
              data-testid="product-prev"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="icon-btn absolute right-4 top-1/2 -translate-y-1/2 bg-obsidian/40 backdrop-blur"
              onClick={next}
              aria-label="Next fragrance"
              data-testid="product-next"
            >
              <ChevronRight size={18} />
            </button>
            <p
              className="tabular absolute bottom-4 left-5 text-[0.65rem] tracking-wide2"
              style={{ color: theme.textColor, opacity: 0.7 }}
            >
              {String(products.indexOf(product) + 1).padStart(2, '0')} —{' '}
              {String(products.length).padStart(2, '0')}
            </p>
          </div>
          {/* Thumbnails / colour selectors */}
          <div className="mt-4 grid grid-cols-5 gap-2 sm:gap-3" role="tablist" aria-label="Select fragrance">
            {products.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={p.id === product.id}
                aria-controls="product-panel"
                onClick={() => {
                  setActive(p.id);
                  track('switch_product', { item_id: p.id, source: 'thumbnail' });
                }}
                className={`group relative aspect-square overflow-hidden border transition-colors duration-300 ${p.id === product.id ? 'border-champagne' : 'border-bronze-border/60 hover:border-champagne/50'}`}
                style={{
                  background: `radial-gradient(circle at 50% 40%, ${p.theme.glowColor}, ${p.theme.backgroundColor} 75%)`,
                }}
                data-testid={`thumb-${p.id}`}
              >
                <ProductImage
                  product={p}
                  className="h-full w-full object-contain p-1.5 transition-transform duration-500 group-hover:scale-105"
                  sizes="90px"
                />
                <span className="sr-only">{p.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <div id="product-panel" role="tabpanel" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="eyebrow mb-4">
                {product.category} · {product.gender}
              </p>
              <h2 id="product-title" className="display-lg">
                {product.name}
              </h2>
              <p
                className="mt-3 font-editorial text-2xl italic"
                style={{
                  color: product.theme.accentColor === '#8C6B3F' ? '#E4C8A0' : product.theme.accentColor,
                }}
              >
                {product.tagline}
              </p>
              <p className="body-lg mt-6 max-w-lg">{product.description}</p>
              <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-bronze-border/60 py-5 text-sm">
                {(
                  [
                    ['Top', product.topNotes],
                    ['Heart', product.heartNotes],
                    ['Base', product.baseNotes],
                  ] as const
                ).map(([label, notes]) => (
                  <div key={label}>
                    <dt className="text-[0.62rem] uppercase tracking-wide2 text-taupe">{label}</dt>
                    <dd className="mt-1.5 leading-snug text-ivory/85">
                      {notes.map((n) => n.name).join(', ')}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs text-taupe">
                Family: {product.family} · Mood: {product.mood.join(', ')}
              </p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-8">
            <ProductPurchasePanel key={product.id} product={product} variant={variant} idPrefix="details" />
          </div>
        </div>
      </div>
    </section>
  );
};
