import { describe, expect, it } from 'vitest';
import { bundles } from '@/data/bundles';
import { productById } from '@/data/products';
import type { BagLine } from '@/types';
import {
  bagItemCount,
  bundleItemsTotal,
  bundlePrice,
  bundleSaving,
  clampQuantity,
  computeTotals,
  deliveryCharge,
  getVariant,
  resolveBag,
  unitPrice,
} from '@/utils/pricing';

const noir = productById('noir');
const line = (productId: string, variantId: string, quantity: number): BagLine =>
  ({ kind: 'product', key: `p:${productId}:${variantId}`, productId, variantId, quantity }) as BagLine;

describe('pricing', () => {
  it('uses salePrice only when lower than price', () => {
    expect(unitPrice({ id: 'a', sizeMl: 50, price: 100, available: true })).toBe(100);
    expect(unitPrice({ id: 'a', sizeMl: 50, price: 100, salePrice: 80, available: true })).toBe(80);
    expect(unitPrice({ id: 'a', sizeMl: 50, price: 100, salePrice: 120, available: true })).toBe(100);
  });

  it('clamps quantities to 1..10 integers', () => {
    expect(clampQuantity(0)).toBe(1);
    expect(clampQuantity(-4)).toBe(1);
    expect(clampQuantity(3.6)).toBe(4);
    expect(clampQuantity(99)).toBe(10);
    expect(clampQuantity(Number.NaN)).toBe(1);
  });

  it('resolves bag lines from local config prices and drops unknown items', () => {
    const v50 = getVariant(noir, '50ml')!;
    const resolved = resolveBag([
      line('noir', '50ml', 2),
      line('noir', '999ml', 1),
      line('ghost', '50ml', 1),
    ]);
    expect(resolved).toHaveLength(1);
    expect(resolved[0]!.unitPrice).toBe(unitPrice(v50));
    expect(resolved[0]!.lineTotal).toBe(unitPrice(v50) * 2);
    expect(resolved[0]!.sizeOptions?.map((o) => o.label)).toEqual(['30ml', '50ml', '100ml']);
  });

  it('only exposes sizes configured for the product', () => {
    const blanc = productById('blanc');
    expect(blanc.variants.map((v) => v.sizeMl)).toEqual([30, 50]);
    expect(resolveBag([line('blanc', '30ml', 1)])[0]!.sizeOptions).toHaveLength(2);
  });

  it('computes subtotal, delivery and total', () => {
    const resolved = resolveBag([line('noir', '50ml', 1), line('azur', '30ml', 2)]);
    const expected =
      unitPrice(getVariant(noir, '50ml')!) + 2 * unitPrice(getVariant(productById('azur'), '30ml')!);
    const totals = computeTotals(resolved, 'inside-dhaka');
    expect(totals.subtotal).toBe(expected);
    expect(totals.delivery).toBe(80);
    expect(totals.total).toBe(expected + 80);
  });

  it('treats "to be confirmed" delivery as null and excludes it from the total', () => {
    const resolved = resolveBag([line('noir', '50ml', 1)]);
    const totals = computeTotals(resolved, 'other');
    expect(totals.delivery).toBeNull();
    expect(totals.total).toBe(totals.subtotal);
  });

  it('charges no delivery on an empty bag', () => {
    expect(deliveryCharge('inside-dhaka', 0)).toBe(0);
  });

  it('counts items across lines', () => {
    expect(bagItemCount([line('noir', '50ml', 2), line('azur', '30ml', 3)])).toBe(5);
  });

  it('prices bundles from config and reports savings honestly', () => {
    for (const b of bundles) {
      expect(bundlePrice(b)).toBeLessThanOrEqual(bundleItemsTotal(b));
      expect(bundleSaving(b)).toBe(bundleItemsTotal(b) - bundlePrice(b));
    }
    const noPrice = bundles.find((b) => b.price === undefined)!;
    expect(bundleSaving(noPrice)).toBe(0);
  });

  it('resolves bundle lines', () => {
    const b = bundles[0]!;
    const [r] = resolveBag([{ kind: 'bundle', key: `b:${b.id}`, bundleId: b.id, quantity: 2 }]);
    expect(r!.lineTotal).toBe(bundlePrice(b) * 2);
    expect(r!.subtitle).toContain('NOIR 50ml');
  });
});
