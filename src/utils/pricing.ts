import { bundles } from '@/data/bundles';
import { findProduct } from '@/data/products';
import { shipping } from '@/config/shipping';
import type { BagLine, Bundle, Product, ProductVariant, ResolvedBagLine } from '@/types';

export const MAX_QUANTITY = 10;
export const MIN_QUANTITY = 1;

export const clampQuantity = (q: number): number => {
  if (!Number.isFinite(q)) return MIN_QUANTITY;
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.round(q)));
};

export const getVariant = (product: Product, variantId: string): ProductVariant | undefined =>
  product.variants.find((v) => v.id === variantId);

export const getDefaultVariant = (product: Product): ProductVariant => {
  const v = getVariant(product, product.defaultVariantId) ?? product.variants[0];
  if (!v) throw new Error(`Product ${product.id} has no variants`);
  return v;
};

/** The price a customer pays for one unit of a variant. */
export const unitPrice = (variant: ProductVariant): number =>
  variant.salePrice !== undefined && variant.salePrice < variant.price ? variant.salePrice : variant.price;

export const bundleItemsTotal = (bundle: Bundle): number =>
  bundle.items.reduce((sum, item) => {
    const product = findProduct(item.productId);
    const variant = product && getVariant(product, item.variantId);
    return variant ? sum + unitPrice(variant) * item.quantity : sum;
  }, 0);

export const bundlePrice = (bundle: Bundle): number => bundle.price ?? bundleItemsTotal(bundle);

/** Saving amount when a bundle is cheaper than its items; 0 otherwise. */
export const bundleSaving = (bundle: Bundle): number =>
  Math.max(0, bundleItemsTotal(bundle) - bundlePrice(bundle));

export const findBundle = (id: string): Bundle | undefined => bundles.find((b) => b.id === id);

export const productLineKey = (productId: string, variantId: string) => `p:${productId}:${variantId}`;
export const bundleLineKey = (bundleId: string) => `b:${bundleId}`;

/** Resolves bag lines against the local catalogue. Invalid lines (removed products/sizes) are dropped. */
export const resolveBag = (lines: BagLine[]): ResolvedBagLine[] =>
  lines.flatMap((line): ResolvedBagLine[] => {
    if (line.kind === 'product') {
      const product = findProduct(line.productId);
      const variant = product && getVariant(product, line.variantId);
      if (!product || !variant) return [];
      const price = unitPrice(variant);
      const quantity = clampQuantity(line.quantity);
      return [
        {
          key: line.key,
          kind: 'product',
          title: product.name,
          subtitle: `${variant.sizeMl}ml · ${product.category}`,
          image: product.image,
          quantity,
          unitPrice: price,
          compareAtUnitPrice: price < variant.price ? variant.price : undefined,
          lineTotal: price * quantity,
          sizeOptions: product.variants.map((v) => ({
            id: v.id,
            label: `${v.sizeMl}ml`,
            available: v.available,
          })),
          variantId: variant.id,
          productId: product.id,
        },
      ];
    }
    const bundle = findBundle(line.bundleId);
    if (!bundle) return [];
    const price = bundlePrice(bundle);
    const quantity = clampQuantity(line.quantity);
    const firstProduct = bundle.items[0] && findProduct(bundle.items[0].productId);
    const compare = bundleItemsTotal(bundle);
    return [
      {
        key: line.key,
        kind: 'bundle',
        title: bundle.name,
        subtitle: bundle.items
          .map((i) => {
            const p = findProduct(i.productId);
            const v = p && getVariant(p, i.variantId);
            return p && v ? `${p.shortName} ${v.sizeMl}ml` : '';
          })
          .filter(Boolean)
          .join(' + '),
        image: bundle.image ?? firstProduct?.image ?? '',
        quantity,
        unitPrice: price,
        compareAtUnitPrice: compare > price ? compare : undefined,
        lineTotal: price * quantity,
        bundleId: bundle.id,
      },
    ];
  });

export const bagSubtotal = (lines: ResolvedBagLine[]): number => lines.reduce((s, l) => s + l.lineTotal, 0);

export const bagItemCount = (lines: BagLine[]): number => lines.reduce((s, l) => s + l.quantity, 0);

/** Delivery charge for a region. Returns null when the seller must confirm it. */
export const deliveryCharge = (regionId: string | undefined, subtotal: number): number | null => {
  if (subtotal <= 0) return 0;
  const threshold = shipping.freeDeliveryThreshold;
  if (threshold !== null && subtotal >= threshold) return 0;
  const region = shipping.regions.find((r) => r.id === (regionId ?? shipping.defaultRegionId));
  return region ? region.charge : null;
};

export interface Totals {
  subtotal: number;
  delivery: number | null;
  total: number;
}

export const computeTotals = (lines: ResolvedBagLine[], regionId?: string): Totals => {
  const subtotal = bagSubtotal(lines);
  const delivery = deliveryCharge(regionId, subtotal);
  return { subtotal, delivery, total: subtotal + (delivery ?? 0) };
};
