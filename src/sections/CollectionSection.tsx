import { Eye, ShoppingBag } from 'lucide-react';
import { useRef } from 'react';
import { useReveal } from '@/components/animations/useReveal';
import { AvailabilityBadge } from '@/components/product/AvailabilityBadge';
import { ProductImage } from '@/components/product/ProductImage';
import { Price } from '@/components/ui/Price';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { signatureCollection } from '@/data/collections';
import { productById } from '@/data/products';
import { useOrderActions } from '@/hooks/useOrderActions';
import { track } from '@/lib/analytics';
import { useUi } from '@/stores/uiStore';
import type { Product } from '@/types';
import { getDefaultVariant, unitPrice } from '@/utils/pricing';

const Card = ({ product, index }: { product: Product; index: number }) => {
  const ref = useRef<HTMLElement>(null);
  const openQuickView = useUi((s) => s.openQuickView);
  const setActive = useUi((s) => s.setActiveProduct);
  const { addToBag } = useOrderActions();
  const variant = getDefaultVariant(product);
  const from = Math.min(...product.variants.map(unitPrice));

  // subtle 3D tilt that follows the pointer (desktop only)
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty('--rx', `${-y * 6}deg`);
    ref.current.style.setProperty('--ry', `${x * 8}deg`);
    ref.current.style.setProperty('--mx', `${(x + 0.5) * 100}%`);
  };
  const onLeave = () => {
    ref.current?.style.setProperty('--rx', '0deg');
    ref.current?.style.setProperty('--ry', '0deg');
  };

  return (
    <article
      ref={ref}
      data-reveal
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="group relative flex flex-col overflow-hidden border border-bronze-border/70 bg-[#171411] transition-[border-color] duration-500 hover:border-champagne/60"
      style={{
        transform: 'perspective(1000px) rotateX(var(--rx,0)) rotateY(var(--ry,0))',
        transition: 'transform 0.4s cubic-bezier(.22,1,.36,1), border-color .5s',
      }}
      aria-labelledby={`card-${product.id}`}
      data-testid={`collection-card-${product.id}`}
    >
      <div
        className="relative aspect-[4/5] overflow-hidden"
        style={{
          background: `radial-gradient(80% 60% at var(--mx,50%) 45%, ${product.theme.glowColor}aa 0%, ${product.theme.backgroundColor} 70%)`,
        }}
      >
        <span
          className="tabular absolute left-3 top-3 z-10 text-[0.6rem] tracking-wide2 sm:left-4 sm:top-4 sm:text-[0.65rem]"
          style={{ color: product.theme.textColor, opacity: 0.6 }}
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        <ProductImage
          product={product}
          className="absolute inset-0 h-full w-full object-contain p-3 transition-transform duration-[1.2s] ease-luxe group-hover:-translate-y-2 group-hover:scale-[1.04] sm:p-6"
          sizes="(max-width: 1024px) 45vw, 22vw"
        />
        <button
          type="button"
          onClick={() => openQuickView(product.id)}
          className="absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 translate-y-3 items-center gap-1.5 whitespace-nowrap rounded-full border border-ivory/20 bg-obsidian/70 px-3 py-1.5 text-[0.56rem] sm:bottom-4 sm:gap-2 sm:px-4 sm:py-2 sm:text-[0.65rem] uppercase tracking-wide2 text-ivory opacity-0 backdrop-blur transition-all duration-500 ease-luxe focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100"
          aria-label={`Quick view ${product.name}`}
        >
          <Eye size={13} aria-hidden /> Quick View
        </button>
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id={`card-${product.id}`} className="font-display text-base leading-tight sm:text-2xl">
              <a
                href="#product"
                className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                onClick={() => {
                  setActive(product.id);
                  track('view_item', { item_id: product.id, source: 'collection-card' });
                }}
              >
                {product.name}
              </a>
            </h3>
            <p className="mt-1 font-editorial text-xs italic text-champagne sm:text-sm">{product.tagline}</p>
          </div>
        </div>
        <p className="mt-3 hidden text-xs text-taupe sm:block">
          {[product.topNotes[0], product.heartNotes[0], product.baseNotes[0]].map((n) => n?.name).join(' · ')}
        </p>
        <div className="mt-auto flex flex-col gap-2.5 pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-5">
          <div>
            <span className="block text-[0.6rem] uppercase tracking-wide2 text-taupe">From</span>
            <Price amount={from} size="sm" />
          </div>
          <button
            type="button"
            className="relative z-10 inline-flex h-9 items-center justify-center gap-2 rounded-full sm:h-10 border border-champagne/50 px-4 text-[0.65rem] font-semibold uppercase tracking-wide2 text-ivory transition-colors hover:bg-champagne hover:text-obsidian"
            onClick={() => addToBag(product, variant, 1)}
            aria-label={`Add ${product.name} ${variant.sizeMl}ml to bag`}
            data-testid={`collection-add-${product.id}`}
          >
            <ShoppingBag size={13} aria-hidden /> Add
          </button>
        </div>
        <div className="mt-3 sm:mt-4">
          <AvailabilityBadge availability={product.availability} />
        </div>
      </div>
    </article>
  );
};

export const CollectionSection = () => {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return (
    <section
      ref={ref}
      id="collection"
      aria-labelledby="collection-title"
      className="relative bg-obsidian py-24 md:py-36"
    >
      <div className="container-luxe">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            id="collection-title"
            eyebrow="The Signature Collection"
            title={
              <>
                Five Signatures. <em className="editorial gold-text">One Presence.</em>
              </>
            }
          />
          <p data-reveal className="body-lg max-w-sm">
            {signatureCollection.description}
          </p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-5 lg:grid-cols-3 xl:grid-cols-5">
          {signatureCollection.productIds.map((id, i) => (
            <Card key={id} product={productById(id)} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};
