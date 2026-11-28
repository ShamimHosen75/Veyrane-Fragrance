import { useCallback } from 'react';
import { track } from '@/lib/analytics';
import { useBag } from '@/stores/bagStore';
import { useUi } from '@/stores/uiStore';
import type { Bundle, Product, ProductVariant } from '@/types';
import { bundlePrice, unitPrice } from '@/utils/pricing';

export const useOrderActions = () => {
  const addProduct = useBag((s) => s.addProduct);
  const addBundle = useBag((s) => s.addBundle);
  const showToast = useUi((s) => s.showToast);
  const openCheckout = useUi((s) => s.openCheckout);

  const addToBag = useCallback(
    (product: Product, variant: ProductVariant, quantity: number) => {
      addProduct(product.id, variant.id, quantity);
      track('add_to_bag', {
        item_id: product.id,
        variant: variant.id,
        quantity,
        value: unitPrice(variant) * quantity,
      });
      showToast(`Added ${product.shortName} ${variant.sizeMl}ml to your bag`);
    },
    [addProduct, showToast],
  );

  const addBundleToBag = useCallback(
    (bundle: Bundle) => {
      addBundle(bundle.id, 1);
      track('add_to_bag', { item_id: bundle.id, bundle: true, quantity: 1, value: bundlePrice(bundle) });
      showToast(`Added ${bundle.name} to your bag`);
    },
    [addBundle, showToast],
  );

  const buyNowCod = useCallback(
    (product: Product, variant: ProductVariant, quantity: number) => {
      track('open_cod_form', { source: 'product', item_id: product.id, variant: variant.id, quantity });
      openCheckout({ kind: 'buy-now', productId: product.id, variantId: variant.id, quantity });
    },
    [openCheckout],
  );

  return { addToBag, addBundleToBag, buyNowCod };
};
