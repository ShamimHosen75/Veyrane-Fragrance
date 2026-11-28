import { useMemo } from 'react';
import { productById } from '@/data/products';
import { useUi } from '@/stores/uiStore';
import { getDefaultVariant, getVariant } from '@/utils/pricing';

/** The currently featured product plus the customer's chosen size for it. */
export const useActiveProduct = () => {
  const id = useUi((s) => s.activeProductId);
  const selected = useUi((s) => s.selectedVariantByProduct[id]);
  return useMemo(() => {
    const product = productById(id);
    const variant = (selected && getVariant(product, selected)) || getDefaultVariant(product);
    return { product, variant };
  }, [id, selected]);
};
