import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { BagLine, ProductId } from '@/types';
import { findProduct } from '@/data/products';
import { bundleLineKey, clampQuantity, findBundle, getVariant, productLineKey } from '@/utils/pricing';

interface BagState {
  lines: BagLine[];
  addProduct: (productId: ProductId, variantId: string, quantity?: number) => void;
  addBundle: (bundleId: string, quantity?: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  changeVariant: (key: string, variantId: string) => void;
  remove: (key: string) => void;
  clear: () => void;
}

const mergeQuantity = (lines: BagLine[], key: string, add: number) =>
  lines.map((l) => (l.key === key ? { ...l, quantity: clampQuantity(l.quantity + add) } : l));

export const useBag = create<BagState>()(
  persist(
    (set) => ({
      lines: [],
      addProduct: (productId, variantId, quantity = 1) =>
        set((s) => {
          const product = findProduct(productId);
          if (!product || !getVariant(product, variantId)) return s;
          const key = productLineKey(productId, variantId);
          if (s.lines.some((l) => l.key === key)) return { lines: mergeQuantity(s.lines, key, quantity) };
          return {
            lines: [
              ...s.lines,
              { kind: 'product', key, productId, variantId, quantity: clampQuantity(quantity) },
            ],
          };
        }),
      addBundle: (bundleId, quantity = 1) =>
        set((s) => {
          if (!findBundle(bundleId)) return s;
          const key = bundleLineKey(bundleId);
          if (s.lines.some((l) => l.key === key)) return { lines: mergeQuantity(s.lines, key, quantity) };
          return {
            lines: [...s.lines, { kind: 'bundle', key, bundleId, quantity: clampQuantity(quantity) }],
          };
        }),
      setQuantity: (key, quantity) =>
        set((s) => ({
          lines: s.lines.map((l) => (l.key === key ? { ...l, quantity: clampQuantity(quantity) } : l)),
        })),
      changeVariant: (key, variantId) =>
        set((s) => {
          const line = s.lines.find((l) => l.key === key);
          if (!line || line.kind !== 'product') return s;
          const product = findProduct(line.productId);
          if (!product || !getVariant(product, variantId)) return s;
          const newKey = productLineKey(line.productId, variantId);
          if (newKey === key) return s;
          const existing = s.lines.find((l) => l.key === newKey);
          if (existing) {
            // merge into the existing line of that size
            return {
              lines: s.lines
                .filter((l) => l.key !== key)
                .map((l) =>
                  l.key === newKey ? { ...l, quantity: clampQuantity(l.quantity + line.quantity) } : l,
                ),
            };
          }
          return { lines: s.lines.map((l) => (l.key === key ? { ...line, key: newKey, variantId } : l)) };
        }),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: 'veyrane:bag',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
      // Drop anything malformed that may be sitting in storage.
      merge: (persisted, current) => {
        const raw = (persisted as { lines?: unknown })?.lines;
        const lines = Array.isArray(raw)
          ? raw.filter(
              (l): l is BagLine =>
                typeof l === 'object' &&
                l !== null &&
                typeof (l as BagLine).key === 'string' &&
                typeof (l as BagLine).quantity === 'number' &&
                ((l as BagLine).kind === 'product' || (l as BagLine).kind === 'bundle'),
            )
          : [];
        return { ...current, lines };
      },
    },
  ),
);
