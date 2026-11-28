import { bundles } from '@/data/bundles';
import { faqs } from '@/data/faqs';
import { products } from '@/data/products';
import { reviews } from '@/data/reviews';
import { shipping } from '@/config/shipping';
import { store } from '@/config/store';
import { bundleItemsTotal, getVariant } from './pricing';

const HEX = /^#[0-9a-f]{6}$/i;

/**
 * Validates local configuration. Returns a list of human-readable problems (empty = OK).
 * Run in development on startup and in the unit test suite.
 */
export const validateCatalogue = (): string[] => {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const p of products) {
    if (ids.has(p.id)) problems.push(`Duplicate product id "${p.id}"`);
    ids.add(p.id);
    if (!p.variants.length) problems.push(`${p.id}: has no variants`);
    if (!getVariant(p, p.defaultVariantId))
      problems.push(`${p.id}: defaultVariantId "${p.defaultVariantId}" not found`);
    const vIds = new Set<string>();
    for (const v of p.variants) {
      if (vIds.has(v.id)) problems.push(`${p.id}: duplicate variant "${v.id}"`);
      vIds.add(v.id);
      if (!(v.price > 0)) problems.push(`${p.id}/${v.id}: price must be > 0`);
      if (v.salePrice !== undefined && !(v.salePrice > 0 && v.salePrice < v.price))
        problems.push(`${p.id}/${v.id}: salePrice must be > 0 and lower than price`);
    }
    for (const [k, c] of Object.entries(p.theme))
      if (!HEX.test(c)) problems.push(`${p.id}: theme.${k} "${c}" is not #RRGGBB`);
    if (!p.topNotes.length || !p.heartNotes.length || !p.baseNotes.length)
      problems.push(`${p.id}: every note layer needs at least one note`);
    if (!p.image.startsWith('/')) problems.push(`${p.id}: image must be an absolute public path`);
  }
  for (const b of bundles) {
    for (const item of b.items) {
      const p = products.find((x) => x.id === item.productId);
      if (!p) problems.push(`bundle ${b.id}: unknown product "${item.productId}"`);
      else if (!getVariant(p, item.variantId))
        problems.push(`bundle ${b.id}: ${item.productId} has no variant "${item.variantId}"`);
    }
    if (b.price !== undefined && b.price > bundleItemsTotal(b))
      problems.push(`bundle ${b.id}: price is higher than buying the items separately`);
  }
  for (const r of reviews)
    if (!ids.has(r.productId)) problems.push(`review ${r.id}: unknown product "${r.productId}"`);
  if (new Set(faqs.map((f) => f.id)).size !== faqs.length) problems.push('Duplicate FAQ ids');
  if (!shipping.regions.some((r) => r.id === shipping.defaultRegionId))
    problems.push('shipping.defaultRegionId not found');
  if (!/^[0-9Xx]{8,15}$/.test(store.whatsappNumber))
    problems.push('store.whatsappNumber must be digits only (international format)');
  return problems;
};
