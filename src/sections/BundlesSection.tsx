import { Gift, ShoppingBag } from 'lucide-react';
import { useRef } from 'react';
import { useReveal } from '@/components/animations/useReveal';
import { WhatsAppOrderLink } from '@/components/order/WhatsAppOrderLink';
import { ProductImage } from '@/components/product/ProductImage';
import { Price } from '@/components/ui/Price';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { bundles } from '@/data/bundles';
import { productById } from '@/data/products';
import { useOrderActions } from '@/hooks/useOrderActions';
import type { Bundle } from '@/types';
import { formatPricePlain } from '@/utils/format';
import { bundleItemsTotal, bundlePrice, bundleSaving, getVariant } from '@/utils/pricing';
import { store } from '@/config/store';

const bundleMessage = (b: Bundle) =>
  [
    `Hello ${store.brandName}!`,
    'I would like to order the following gift set:',
    `Bundle: ${b.name}`,
    ...b.items.map((i) => {
      const p = productById(i.productId);
      return `- ${p.name} ${getVariant(p, i.variantId)?.sizeMl ?? ''}ml × ${i.quantity}`;
    }),
    `Bundle Price: ${formatPricePlain(bundlePrice(b))}`,
    'Quantity: 1',
    'Payment Method: Cash on Delivery',
    'Please confirm availability, delivery charges, and the ordering process.',
    'Thank you.',
  ].join('\n');

export const BundlesSection = () => {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const { addBundleToBag } = useOrderActions();
  const available = bundles.filter((b) => b.available);
  if (!available.length) return null;

  return (
    <section
      ref={ref}
      id="gifts"
      aria-labelledby="gifts-title"
      className="relative bg-[#120f0d] py-24 md:py-36"
    >
      <div className="container-luxe">
        <SectionHeading
          id="gifts-title"
          eyebrow="Gift Sets & Bundles"
          title={
            <>
              Gifts that are <em className="editorial gold-text">remembered</em>
            </>
          }
          intro="Curated pairings presented in the Veyrane keepsake box."
        />
        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-6 lg:grid-cols-3">
          {available.map((b) => {
            const saving = bundleSaving(b);
            const price = bundlePrice(b);
            return (
              <article
                key={b.id}
                data-reveal
                className="group flex flex-col border border-bronze-border/70 max-lg:[&:last-child:nth-child(odd)]:col-span-2 bg-gradient-to-b from-[#1a1613] to-[#14110f] transition-colors duration-500 hover:border-champagne/50"
                data-testid={`bundle-${b.id}`}
              >
                <div
                  className={`relative flex h-40 items-end justify-center overflow-hidden bg-[radial-gradient(70%_80%_at_50%_100%,rgba(198,164,119,0.22),transparent_70%)] px-3 pt-6 sm:h-64 sm:px-6 sm:pt-8 ${b.items.length > 3 ? '[--spread:20px] sm:[--spread:48px]' : '[--spread:36px] sm:[--spread:80px]'}`}
                >
                  {b.items.map((i, idx) => {
                    const n = b.items.length;
                    return (
                      <div
                        key={i.productId}
                        className="absolute bottom-3 h-[78%] transition-transform duration-700 ease-luxe group-hover:-translate-y-2"
                        style={{
                          transform: `translateX(calc(${idx - (n - 1) / 2} * var(--spread))) rotate(${(idx - (n - 1) / 2) * 4}deg)`,
                          zIndex: n - Math.abs(Math.round(idx - (n - 1) / 2)),
                        }}
                      >
                        <ProductImage
                          product={productById(i.productId)}
                          className="h-full w-auto object-contain drop-shadow-[0_16px_20px_rgba(0,0,0,0.55)]"
                          sizes="(max-width: 640px) 90px, 160px"
                        />
                      </div>
                    );
                  })}
                  {saving > 0 && (
                    <span className="absolute right-2 top-2 rounded-full bg-champagne px-2 py-0.5 text-[0.52rem] font-bold uppercase tracking-wide text-obsidian sm:right-4 sm:top-4 sm:px-3 sm:py-1 sm:text-[0.62rem] sm:tracking-wide2">
                      Save {formatPricePlain(saving)}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-3 sm:p-6">
                  <h3 className="flex items-start gap-2 font-display text-base leading-tight sm:items-center sm:text-3xl">
                    <Gift size={18} className="mt-0.5 hidden shrink-0 text-champagne sm:block" aria-hidden />{' '}
                    {b.name}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-taupe sm:line-clamp-none sm:text-sm">
                    {b.description}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
                    {b.items.map((i) => {
                      const p = productById(i.productId);
                      return (
                        <li
                          key={i.productId}
                          className="chip px-2 py-1 text-[0.5rem] tracking-wide sm:px-3.5 sm:py-1.5 sm:text-[0.62rem] sm:tracking-wide2"
                        >
                          {p.shortName} · {getVariant(p, i.variantId)?.sizeMl}ml
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-auto pt-4 sm:pt-6">
                    <Price
                      className="flex-wrap gap-y-0"
                      amount={price}
                      compareAt={saving > 0 ? bundleItemsTotal(b) : undefined}
                      size="md"
                    />
                    <div className="mt-3 grid gap-2 sm:mt-4">
                      <button
                        type="button"
                        className="btn-outline w-full max-sm:min-h-[40px] max-sm:gap-1.5 max-sm:px-2 max-sm:text-[0.58rem] max-sm:tracking-wide"
                        onClick={() => addBundleToBag(b)}
                        data-testid={`bundle-add-${b.id}`}
                      >
                        <ShoppingBag size={15} aria-hidden /> Add to Bag
                      </button>
                      <WhatsAppOrderLink
                        message={bundleMessage(b)}
                        source={`bundle-${b.id}`}
                        className="btn-whatsapp w-full max-sm:min-h-[40px] max-sm:gap-1.5 max-sm:px-2 max-sm:text-[0.58rem] max-sm:tracking-wide"
                      >
                        <span className="sm:hidden">WhatsApp</span>
                        <span className="hidden sm:inline">Order on WhatsApp</span>
                      </WhatsAppOrderLink>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
