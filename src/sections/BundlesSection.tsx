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
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {available.map((b) => {
            const saving = bundleSaving(b);
            const price = bundlePrice(b);
            return (
              <article
                key={b.id}
                data-reveal
                className="group flex flex-col border border-bronze-border/70 bg-gradient-to-b from-[#1a1613] to-[#14110f] transition-colors duration-500 hover:border-champagne/50"
                data-testid={`bundle-${b.id}`}
              >
                <div className="relative flex h-64 items-end justify-center overflow-hidden bg-[radial-gradient(70%_80%_at_50%_100%,rgba(198,164,119,0.22),transparent_70%)] px-6 pt-8">
                  {b.items.map((i, idx) => {
                    const n = b.items.length;
                    const offset = (idx - (n - 1) / 2) * (n > 3 ? 48 : 80);
                    return (
                      <div
                        key={i.productId}
                        className="absolute bottom-4 h-[78%] transition-transform duration-700 ease-luxe group-hover:-translate-y-2"
                        style={{
                          transform: `translateX(${offset}px) rotate(${(idx - (n - 1) / 2) * 4}deg)`,
                          zIndex: n - Math.abs(Math.round(idx - (n - 1) / 2)),
                        }}
                      >
                        <ProductImage
                          product={productById(i.productId)}
                          className="h-full w-auto object-contain drop-shadow-[0_16px_20px_rgba(0,0,0,0.55)]"
                          sizes="160px"
                        />
                      </div>
                    );
                  })}
                  {saving > 0 && (
                    <span className="absolute right-4 top-4 rounded-full bg-champagne px-3 py-1 text-[0.62rem] font-bold uppercase tracking-wide2 text-obsidian">
                      Save {formatPricePlain(saving)}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="flex items-center gap-2 font-display text-3xl">
                    <Gift size={18} className="text-champagne" aria-hidden /> {b.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-taupe">{b.description}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {b.items.map((i) => {
                      const p = productById(i.productId);
                      return (
                        <li key={i.productId} className="chip text-[0.62rem]">
                          {p.shortName} · {getVariant(p, i.variantId)?.sizeMl}ml
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-auto pt-6">
                    <Price
                      amount={price}
                      compareAt={saving > 0 ? bundleItemsTotal(b) : undefined}
                      size="md"
                    />
                    <div className="mt-4 grid gap-2">
                      <button
                        type="button"
                        className="btn-outline w-full"
                        onClick={() => addBundleToBag(b)}
                        data-testid={`bundle-add-${b.id}`}
                      >
                        <ShoppingBag size={15} aria-hidden /> Add to Bag
                      </button>
                      <WhatsAppOrderLink message={bundleMessage(b)} source={`bundle-${b.id}`} />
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
