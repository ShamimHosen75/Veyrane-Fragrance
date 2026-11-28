import { create } from 'zustand';
import type { ProductId } from '@/types';
import { products } from '@/data/products';

export type CheckoutSource =
  { kind: 'bag' } | { kind: 'buy-now'; productId: ProductId; variantId: string; quantity: number };

interface Toast {
  id: number;
  message: string;
}

interface UiState {
  activeProductId: ProductId;
  /** Which way the last switch went, used to direct transitions */
  switchDirection: 1 | -1;
  selectedVariantByProduct: Partial<Record<ProductId, string>>;
  bagOpen: boolean;
  checkout: CheckoutSource | null;
  quickViewProductId: ProductId | null;
  viewerOpen: boolean;
  mobileNavOpen: boolean;
  toast: Toast | null;
  setActiveProduct: (id: ProductId) => void;
  nextProduct: () => void;
  prevProduct: () => void;
  selectVariant: (productId: ProductId, variantId: string) => void;
  openBag: () => void;
  closeBag: () => void;
  openCheckout: (source: CheckoutSource) => void;
  closeCheckout: () => void;
  openQuickView: (id: ProductId) => void;
  closeQuickView: () => void;
  setViewerOpen: (open: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
  showToast: (message: string) => void;
  dismissToast: () => void;
}

const ids = products.map((p) => p.id);
const step = (current: ProductId, dir: 1 | -1): ProductId => {
  const i = ids.indexOf(current);
  return ids[(i + dir + ids.length) % ids.length]!;
};

export const useUi = create<UiState>()((set, get) => ({
  activeProductId: ids[0]!,
  switchDirection: 1,
  selectedVariantByProduct: {},
  bagOpen: false,
  checkout: null,
  quickViewProductId: null,
  viewerOpen: false,
  mobileNavOpen: false,
  toast: null,
  setActiveProduct: (id) => {
    const cur = get().activeProductId;
    if (cur === id) return;
    set({ activeProductId: id, switchDirection: ids.indexOf(id) >= ids.indexOf(cur) ? 1 : -1 });
  },
  nextProduct: () => set((s) => ({ activeProductId: step(s.activeProductId, 1), switchDirection: 1 })),
  prevProduct: () => set((s) => ({ activeProductId: step(s.activeProductId, -1), switchDirection: -1 })),
  selectVariant: (productId, variantId) =>
    set((s) => ({ selectedVariantByProduct: { ...s.selectedVariantByProduct, [productId]: variantId } })),
  openBag: () => set({ bagOpen: true, mobileNavOpen: false }),
  closeBag: () => set({ bagOpen: false }),
  openCheckout: (source) => set({ checkout: source, bagOpen: false, quickViewProductId: null }),
  closeCheckout: () => set({ checkout: null }),
  openQuickView: (id) => set({ quickViewProductId: id }),
  closeQuickView: () => set({ quickViewProductId: null }),
  setViewerOpen: (open) => set({ viewerOpen: open }),
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
  showToast: (message) => set({ toast: { id: Date.now(), message } }),
  dismissToast: () => set({ toast: null }),
}));
