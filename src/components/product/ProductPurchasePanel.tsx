import { ShoppingBag, Truck } from 'lucide-react';
import { useState } from 'react';
import { WhatsAppOrderLink } from '@/components/order/WhatsAppOrderLink';
import { Price } from '@/components/ui/Price';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { SizeSelector } from '@/components/ui/SizeSelector';
import { shipping } from '@/config/shipping';
import { useOrderActions } from '@/hooks/useOrderActions';
import { useUi } from '@/stores/uiStore';
import type { Product, ProductVariant } from '@/types';
import { formatPrice } from '@/utils/format';
import { clampQuantity, unitPrice } from '@/utils/pricing';
import { singleProductMessage } from '@/utils/whatsapp';
import { AvailabilityBadge } from './AvailabilityBadge';

interface Props {
  product: Product;
  variant: ProductVariant;
  idPrefix: string;
  compact?: boolean;
}

/** Size, quantity, live price and the three ordering actions for one product. */
export const ProductPurchasePanel = ({ product, variant, idPrefix, compact }: Props) => {
  const selectVariant = useUi((s) => s.selectVariant);
  const [qty, setQty] = useState(1);
  const { addToBag, buyNowCod } = useOrderActions();
  const each = unitPrice(variant);
  const soldOut = product.availability === 'out-of-stock' || !variant.available;
  const minDelivery = Math.min(...shipping.regions.map((r) => r.charge ?? Infinity));

  return (
    <div className="space-y-6" data-testid={`${idPrefix}-purchase`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="field-label">
            Price{' '}
            {qty > 1 && (
              <span className="normal-case tracking-normal text-taupe/70">
                · {qty} × {variant.sizeMl}ml
              </span>
            )}
          </p>
          <Price
            amount={each * qty}
            compareAt={each < variant.price ? variant.price * qty : undefined}
            size="lg"
          />
        </div>
        <AvailabilityBadge availability={product.availability} />
      </div>

      <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
        <div>
          <p className="field-label" id={`${idPrefix}-size-label`}>
            Size
          </p>
          <SizeSelector
            variants={product.variants}
            value={variant.id}
            onChange={(id) => selectVariant(product.id, id)}
            name={`${idPrefix}-size-${product.id}`}
          />
        </div>
        <div>
          <p className="field-label">Quantity</p>
          <QuantityStepper value={qty} onChange={(v) => setQty(clampQuantity(v))} />
        </div>
      </div>

      <div className={`grid gap-3 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <button
          type="button"
          className="btn-outline w-full"
          onClick={() => addToBag(product, variant, qty)}
          disabled={soldOut}
          data-testid={`${idPrefix}-add-to-bag`}
        >
          <ShoppingBag size={16} aria-hidden />
          Add to Bag
        </button>
        <button
          type="button"
          className="btn-gold w-full"
          onClick={() => buyNowCod(product, variant, qty)}
          disabled={soldOut}
          data-testid={`${idPrefix}-cod`}
        >
          <Truck size={16} aria-hidden />
          Cash on Delivery
        </button>
        <div className={compact ? '' : 'sm:col-span-2'}>
          <WhatsAppOrderLink
            message={singleProductMessage(product, variant, qty)}
            source={`${idPrefix}-product`}
            withCopy
            disabled={soldOut}
            testId={`${idPrefix}-whatsapp`}
          />
        </div>
      </div>

      <p className="flex items-start gap-2.5 text-[0.8rem] leading-relaxed text-taupe">
        <Truck size={15} className="mt-0.5 shrink-0 text-champagne" aria-hidden />
        <span>
          Cash on Delivery nationwide
          {Number.isFinite(minDelivery) && <> · delivery estimated from {formatPrice(minDelivery)}</>}.{' '}
          {shipping.note}
        </span>
      </p>
    </div>
  );
};
