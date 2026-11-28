import { ShoppingBag, Trash2, Truck } from 'lucide-react';
import { useState } from 'react';
import { WhatsAppOrderLink } from '@/components/order/WhatsAppOrderLink';
import { Overlay } from '@/components/ui/Overlay';
import { Price } from '@/components/ui/Price';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { shipping } from '@/config/shipping';
import { track } from '@/lib/analytics';
import { useBag } from '@/stores/bagStore';
import { useUi } from '@/stores/uiStore';
import { formatPrice } from '@/utils/format';
import { computeTotals, resolveBag } from '@/utils/pricing';
import { bagEnquiryMessage } from '@/utils/whatsapp';

export const BagDrawer = () => {
  const open = useUi((s) => s.bagOpen);
  const close = useUi((s) => s.closeBag);
  const openCheckout = useUi((s) => s.openCheckout);
  const lines = useBag((s) => s.lines);
  const { setQuantity, remove, changeVariant, clear } = useBag();
  const [regionId, setRegionId] = useState<string>(shipping.defaultRegionId);
  const [confirmClear, setConfirmClear] = useState(false);
  const resolved = resolveBag(lines);
  const totals = computeTotals(resolved, regionId);
  const empty = resolved.length === 0;

  const footer = empty ? null : (
    <div className="space-y-4" data-testid="bag-summary">
      <label className="block">
        <span className="field-label">Estimate delivery for</span>
        <select
          className="field py-2.5 text-sm"
          value={regionId}
          onChange={(e) => setRegionId(e.target.value)}
          data-testid="bag-region"
        >
          {shipping.regions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label} — {r.charge === null ? 'to be confirmed' : formatPrice(r.charge)}
            </option>
          ))}
        </select>
      </label>
      <dl className="space-y-1.5 text-sm">
        <div className="flex justify-between text-ivory/75">
          <dt>Subtotal</dt>
          <dd className="tabular" data-testid="bag-subtotal">
            {formatPrice(totals.subtotal)}
          </dd>
        </div>
        <div className="flex justify-between text-ivory/75">
          <dt>Delivery (estimate)</dt>
          <dd className="tabular" data-testid="bag-delivery">
            {totals.delivery === null
              ? 'To be confirmed'
              : totals.delivery === 0
                ? 'Free'
                : formatPrice(totals.delivery)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-bronze-border/60 pt-3 text-base">
          <dt className="font-semibold">Estimated total</dt>
          <dd className="tabular font-display text-2xl" data-testid="bag-total">
            {formatPrice(totals.total)}
          </dd>
        </div>
      </dl>
      <p className="text-[0.72rem] leading-relaxed text-taupe">{shipping.note}</p>
      <div className="grid gap-2.5">
        <button
          type="button"
          className="btn-gold w-full"
          onClick={() => {
            track('open_cod_form', { source: 'bag', items: resolved.length });
            openCheckout({ kind: 'bag' });
          }}
          data-testid="bag-cod"
        >
          <Truck size={16} aria-hidden /> Cash on Delivery
        </button>
        <WhatsAppOrderLink
          message={bagEnquiryMessage(resolved, totals)}
          source="bag"
          withCopy
          testId="bag-whatsapp"
        />
      </div>
    </div>
  );

  return (
    <Overlay
      open={open}
      onClose={close}
      title="Your Bag"
      variant="drawer"
      footer={footer}
      testId="bag-drawer"
    >
      {empty ? (
        <div className="flex h-full min-h-[50svh] flex-col items-center justify-center px-8 text-center">
          <ShoppingBag size={36} className="text-champagne" aria-hidden />
          <p className="mt-5 font-display text-2xl">Your bag is empty</p>
          <p className="mt-2 text-sm text-taupe">Discover the collection and find your signature.</p>
          <a href="#collection" onClick={close} className="btn-outline mt-8">
            Explore the Collection
          </a>
        </div>
      ) : (
        <div className="px-6 py-4">
          <ul className="divide-y divide-bronze-border/50" aria-label="Items in your bag">
            {resolved.map((l) => (
              <li key={l.key} className="flex gap-4 py-5" data-testid="bag-line">
                <div className="h-24 w-20 shrink-0 overflow-hidden border border-bronze-border/50 bg-[radial-gradient(circle_at_50%_40%,#3a2f25,#14110f_75%)]">
                  {l.image && (
                    <img
                      src={l.image.replace('.webp', '-480.webp')}
                      alt=""
                      className="h-full w-full object-contain p-1"
                      loading="lazy"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-xl leading-tight">{l.title}</p>
                      <p className="mt-0.5 text-xs text-taupe">{l.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      className="text-taupe transition-colors hover:text-[#e08a97]"
                      onClick={() => remove(l.key)}
                      aria-label={`Remove ${l.title}`}
                      data-testid="bag-remove"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {l.sizeOptions && l.sizeOptions.length > 1 && (
                        <label>
                          <span className="sr-only">Size for {l.title}</span>
                          <select
                            className="h-9 rounded-[3px] border border-bronze-border bg-obsidian px-2 text-xs text-ivory focus:border-champagne focus:outline-none"
                            value={l.variantId}
                            onChange={(e) => changeVariant(l.key, e.target.value)}
                            data-testid="bag-size"
                          >
                            {l.sizeOptions.map((o) => (
                              <option key={o.id} value={o.id} disabled={!o.available}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                      <QuantityStepper
                        size="sm"
                        value={l.quantity}
                        onChange={(q) => setQuantity(l.key, q)}
                        label={`Quantity for ${l.title}`}
                      />
                    </div>
                    <Price
                      amount={l.lineTotal}
                      compareAt={l.compareAtUnitPrice ? l.compareAtUnitPrice * l.quantity : undefined}
                      size="sm"
                    />
                  </div>
                  {l.quantity > 1 && (
                    <p className="tabular mt-1 text-right text-[0.7rem] text-taupe">
                      {formatPrice(l.unitPrice)} each
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <div className="pb-2 pt-3 text-right">
            {confirmClear ? (
              <span className="inline-flex items-center gap-3 text-xs">
                Clear all items?
                <button
                  type="button"
                  className="font-semibold text-[#e08a97] hover:underline"
                  onClick={() => {
                    clear();
                    setConfirmClear(false);
                  }}
                  data-testid="bag-clear-confirm"
                >
                  Yes, clear
                </button>
                <button
                  type="button"
                  className="text-taupe hover:underline"
                  onClick={() => setConfirmClear(false)}
                >
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                className="text-xs text-taupe underline-offset-4 hover:text-gold hover:underline"
                onClick={() => setConfirmClear(true)}
                data-testid="bag-clear"
              >
                Clear bag
              </button>
            )}
          </div>
        </div>
      )}
    </Overlay>
  );
};
