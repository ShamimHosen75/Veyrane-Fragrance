import { useEffect } from 'react';
import { Overlay } from '@/components/ui/Overlay';
import { productById } from '@/data/products';
import { track } from '@/lib/analytics';
import { useUi } from '@/stores/uiStore';
import { getDefaultVariant, getVariant } from '@/utils/pricing';
import { ProductImage } from './ProductImage';
import { ProductPurchasePanel } from './ProductPurchasePanel';

export const QuickView = () => {
  const id = useUi((s) => s.quickViewProductId);
  const close = useUi((s) => s.closeQuickView);
  const selected = useUi((s) => (id ? s.selectedVariantByProduct[id] : undefined));
  const product = id ? productById(id) : null;
  const variant = product ? (selected && getVariant(product, selected)) || getDefaultVariant(product) : null;

  useEffect(() => {
    if (id) track('view_item', { item_id: id, source: 'quick-view' });
  }, [id]);

  return (
    <Overlay
      open={Boolean(product)}
      onClose={close}
      title={product ? product.name : 'Quick view'}
      hideTitle
      variant="dialog"
      className="max-w-5xl"
      testId="quick-view"
    >
      {product && variant && (
        <div className="grid md:grid-cols-2">
          <div
            className="relative flex min-h-[300px] items-center justify-center p-8"
            style={{
              background: `radial-gradient(70% 60% at 50% 45%, ${product.theme.glowColor}, ${product.theme.backgroundColor} 75%)`,
            }}
          >
            <ProductImage
              product={product}
              eager
              className="h-[38svh] w-auto object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.5)] md:h-[56svh]"
              sizes="(max-width: 768px) 80vw, 40vw"
            />
          </div>
          <div className="p-6 md:p-8">
            <p className="eyebrow mb-3">
              {product.category} · {product.family}
            </p>
            <h3 className="font-display text-4xl font-semibold">{product.name}</h3>
            <p className="mt-2 font-editorial text-lg italic text-champagne">{product.tagline}</p>
            <p className="mt-4 text-sm leading-relaxed text-ivory/75">{product.description}</p>
            <p className="mt-3 text-xs text-taupe">
              Top: {product.topNotes.map((n) => n.name).join(', ')} · Heart:{' '}
              {product.heartNotes.map((n) => n.name).join(', ')} · Base:{' '}
              {product.baseNotes.map((n) => n.name).join(', ')}
            </p>
            <div className="mt-6">
              <ProductPurchasePanel product={product} variant={variant} idPrefix="quickview" compact />
            </div>
          </div>
        </div>
      )}
    </Overlay>
  );
};
