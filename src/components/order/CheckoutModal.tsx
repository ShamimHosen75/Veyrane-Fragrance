import { AlertCircle, CheckCircle2, Copy, Truck } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { WhatsAppIcon } from '@/components/ui/Icons';
import { Overlay } from '@/components/ui/Overlay';
import { shipping } from '@/config/shipping';
import { isPlaceholderWhatsApp } from '@/config/store';
import { track } from '@/lib/analytics';
import { useBag } from '@/stores/bagStore';
import { useUi, type CheckoutSource } from '@/stores/uiStore';
import type { BagLine, CustomerDetails } from '@/types';
import { formatPrice } from '@/utils/format';
import { computeTotals, productLineKey, resolveBag } from '@/utils/pricing';
import { hasErrors, validateCustomer, type FieldErrors } from '@/utils/validation';
import { buildWhatsAppUrl, codOrderMessage, copyToClipboard, openWhatsApp } from '@/utils/whatsapp';

const EMPTY: CustomerDetails = {
  fullName: '',
  phone: '',
  address: '',
  district: '',
  deliveryRegionId: shipping.defaultRegionId,
  notes: '',
};

const linesFor = (source: CheckoutSource | null, bag: BagLine[]): BagLine[] => {
  if (!source) return [];
  if (source.kind === 'bag') return bag;
  return [
    {
      kind: 'product',
      key: productLineKey(source.productId, source.variantId),
      productId: source.productId,
      variantId: source.variantId,
      quantity: source.quantity,
    },
  ];
};

type Field = Exclude<keyof CustomerDetails, 'deliveryRegionId'>;

const FIELDS: {
  name: Field;
  label: string;
  type?: string;
  autoComplete: string;
  placeholder: string;
  multiline?: boolean;
  optional?: boolean;
  inputMode?: 'tel' | 'text';
}[] = [
  { name: 'fullName', label: 'Full name', autoComplete: 'name', placeholder: 'Your full name' },
  {
    name: 'phone',
    label: 'Phone number',
    type: 'tel',
    autoComplete: 'tel',
    placeholder: '01XXXXXXXXX',
    inputMode: 'tel',
  },
  {
    name: 'address',
    label: 'Delivery address',
    autoComplete: 'street-address',
    placeholder: 'House, road, area, landmark',
    multiline: true,
  },
  { name: 'district', label: 'District / City', autoComplete: 'address-level2', placeholder: 'e.g. Dhaka' },
  {
    name: 'notes',
    label: 'Order notes',
    autoComplete: 'off',
    placeholder: 'Gift wrapping, preferred delivery time…',
    multiline: true,
    optional: true,
  },
];

/**
 * Cash on Delivery checkout. There is no backend: confirming generates a structured
 * order message and opens WhatsApp. The order is only requested once the customer
 * sends that message — the UI never claims the order was placed.
 */
export const CheckoutModal = () => {
  const source = useUi((s) => s.checkout);
  const close = useUi((s) => s.closeCheckout);
  const bagLines = useBag((s) => s.lines);
  const clearBag = useBag((s) => s.clear);
  const [form, setForm] = useState<CustomerDetails>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [ready, setReady] = useState<{ message: string; opened: boolean } | null>(null);
  const [copied, setCopied] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const open = source !== null;
  const resolved = useMemo(() => resolveBag(linesFor(source, bagLines)), [source, bagLines]);
  const totals = computeTotals(resolved, form.deliveryRegionId);

  useEffect(() => {
    if (!open) {
      setReady(null);
      setErrors({});
      setCopied(false);
    }
  }, [open]);

  const update = (name: keyof CustomerDetails, value: string) => {
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateCustomer(form, resolved);
    const clean = Object.fromEntries(Object.entries(errs).filter(([, v]) => v)) as FieldErrors;
    setErrors(clean);
    if (hasErrors(clean)) {
      const first = Object.keys(clean)[0];
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus());
      return;
    }
    const message = codOrderMessage(form, resolved, totals);
    track('cod_order_request', {
      items: resolved.length,
      value: totals.subtotal,
      region: form.deliveryRegionId,
    });
    track('whatsapp_order_click', { source: 'cod-checkout' });
    const opened = openWhatsApp(buildWhatsAppUrl(message));
    setReady({ message, opened });
  };

  const title = ready ? 'Almost there' : 'Cash on Delivery';

  return (
    <Overlay open={open} onClose={close} title={title} variant="dialog" testId="checkout-modal">
      {ready ? (
        <div className="px-6 py-8 md:px-10" data-testid="checkout-ready">
          <div className="flex items-start gap-4">
            <CheckCircle2 className="mt-1 shrink-0 text-champagne" size={26} aria-hidden />
            <div>
              <p className="font-display text-2xl leading-snug md:text-3xl" role="status">
                Your Cash on Delivery order details are ready. Please send the WhatsApp message to complete
                your order request.
              </p>
              <p className="mt-3 text-sm text-taupe">
                {ready.opened
                  ? 'WhatsApp has opened in a new window with your order filled in — just press send. Our team will confirm price, delivery charge and availability.'
                  : 'Your browser did not open WhatsApp automatically. Use the button below, or copy the order details and send them to us on WhatsApp.'}
              </p>
            </div>
          </div>
          <pre
            className="mt-6 max-h-64 overflow-auto whitespace-pre-wrap rounded-[3px] border border-bronze-border/60 bg-obsidian/60 p-4 font-sans text-xs leading-relaxed text-ivory/80"
            data-testid="order-message"
          >
            {ready.message}
          </pre>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <a
              href={buildWhatsAppUrl(ready.message)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp"
              data-testid="checkout-open-whatsapp"
            >
              <WhatsAppIcon className="text-whatsapp" /> Open WhatsApp
            </a>
            <button
              type="button"
              className="btn-outline"
              onClick={async () => {
                setCopied(await copyToClipboard(ready.message));
                setTimeout(() => setCopied(false), 2400);
              }}
            >
              <Copy size={15} aria-hidden />{' '}
              <span aria-live="polite">{copied ? 'Copied' : 'Copy order details'}</span>
            </button>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-bronze-border/60 pt-5 text-sm">
            <button
              type="button"
              className="text-taupe underline-offset-4 hover:text-gold hover:underline"
              onClick={() => setReady(null)}
            >
              ← Edit details
            </button>
            {source?.kind === 'bag' ? (
              <button
                type="button"
                className="text-taupe underline-offset-4 hover:text-gold hover:underline"
                onClick={() => {
                  clearBag();
                  close();
                }}
              >
                I have sent the message — clear my bag
              </button>
            ) : (
              <button
                type="button"
                className="text-taupe underline-offset-4 hover:text-gold hover:underline"
                onClick={close}
              >
                Close
              </button>
            )}
          </div>
        </div>
      ) : (
        <form
          ref={formRef}
          noValidate
          onSubmit={onSubmit}
          className="grid gap-0 md:grid-cols-[1.25fr_1fr]"
          data-testid="cod-form"
        >
          <div className="space-y-5 px-6 py-6 md:px-8">
            <p className="text-sm text-taupe">
              Pay in cash when your order arrives. We confirm everything with you on WhatsApp before dispatch.
            </p>
            {FIELDS.map((f) => {
              const id = `cod-${f.name}`;
              const err = errors[f.name];
              const common = {
                id,
                name: f.name,
                value: form[f.name],
                autoComplete: f.autoComplete,
                placeholder: f.placeholder,
                'aria-invalid': err ? true : undefined,
                'aria-describedby': err ? `${id}-err` : undefined,
                required: !f.optional,
                className: 'field',
              } as const;
              return (
                <div key={f.name}>
                  <label htmlFor={id} className="field-label">
                    {f.label}{' '}
                    {f.optional && (
                      <span className="normal-case tracking-normal text-taupe/60">(optional)</span>
                    )}
                  </label>
                  {f.multiline ? (
                    <textarea
                      {...common}
                      rows={f.name === 'notes' ? 2 : 3}
                      maxLength={f.name === 'notes' ? 500 : 300}
                      onChange={(e) => update(f.name, e.target.value)}
                    />
                  ) : (
                    <input
                      {...common}
                      type={f.type ?? 'text'}
                      inputMode={f.inputMode}
                      onChange={(e) => update(f.name, e.target.value)}
                    />
                  )}
                  {err && (
                    <p id={`${id}-err`} className="field-error flex items-center gap-1.5">
                      <AlertCircle size={13} aria-hidden /> {err}
                    </p>
                  )}
                </div>
              );
            })}
            <fieldset>
              <legend className="field-label">Delivery area</legend>
              <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
                {shipping.regions.map((r) => (
                  <label
                    key={r.id}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-[3px] border px-3.5 py-3 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-gold ${
                      form.deliveryRegionId === r.id
                        ? 'border-champagne bg-champagne/10'
                        : 'border-bronze-border hover:border-champagne/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryRegionId"
                      value={r.id}
                      checked={form.deliveryRegionId === r.id}
                      onChange={() => update('deliveryRegionId', r.id)}
                      className="sr-only"
                    />
                    <span>
                      <span className="block">{r.label}</span>
                      <span className="text-[0.7rem] text-taupe">{r.estimatedDays}</span>
                    </span>
                    <span className="tabular text-xs text-gold">
                      {r.charge === null ? 'TBC' : formatPrice(r.charge)}
                    </span>
                  </label>
                ))}
              </div>
              {errors.deliveryRegionId && <p className="field-error">{errors.deliveryRegionId}</p>}
            </fieldset>
          </div>

          {/* Summary */}
          <aside
            className="flex flex-col border-t border-bronze-border/60 bg-[#13100e] px-6 py-6 md:border-l md:border-t-0 md:px-7"
            aria-label="Order summary"
          >
            <h3 className="eyebrow mb-4">Order summary</h3>
            {resolved.length === 0 ? (
              <p className="text-sm text-taupe">No products selected.</p>
            ) : (
              <ul className="space-y-3 text-sm" data-testid="checkout-lines">
                {resolved.map((l) => (
                  <li key={l.key} className="flex justify-between gap-3">
                    <span>
                      <span className="block">{l.title}</span>
                      <span className="text-xs text-taupe">
                        {l.subtitle} · Qty {l.quantity}
                      </span>
                    </span>
                    <span className="tabular shrink-0">{formatPrice(l.lineTotal)}</span>
                  </li>
                ))}
              </ul>
            )}
            {errors.items && <p className="field-error">{errors.items}</p>}
            <dl className="mt-5 space-y-1.5 border-t border-bronze-border/60 pt-4 text-sm">
              <div className="flex justify-between text-ivory/75">
                <dt>Subtotal</dt>
                <dd className="tabular" data-testid="checkout-subtotal">
                  {formatPrice(totals.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-ivory/75">
                <dt>Delivery charge</dt>
                <dd className="tabular" data-testid="checkout-delivery">
                  {totals.delivery === null ? 'To be confirmed' : formatPrice(totals.delivery)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between pt-2">
                <dt className="font-semibold">Estimated total</dt>
                <dd className="tabular font-display text-2xl" data-testid="checkout-total">
                  {formatPrice(totals.total)}
                </dd>
              </div>
              <div className="flex justify-between pt-1 text-xs text-taupe">
                <dt>Payment method</dt>
                <dd>Cash on Delivery</dd>
              </div>
            </dl>
            <p className="mt-4 text-[0.72rem] leading-relaxed text-taupe">{shipping.note}</p>
            {isPlaceholderWhatsApp() && import.meta.env.DEV && (
              <p className="mt-3 text-[0.7rem] text-[#e08a97]">
                Dev note: WhatsApp number is still the placeholder in src/config/store.ts.
              </p>
            )}
            <div className="mt-auto pt-6">
              <button
                type="submit"
                className="btn-gold w-full"
                disabled={resolved.length === 0}
                data-testid="cod-confirm"
              >
                <Truck size={16} aria-hidden /> Confirm COD Order
              </button>
              <p className="mt-3 text-center text-[0.7rem] text-taupe">
                Opens WhatsApp with your order details ready to send.
              </p>
            </div>
          </aside>
        </form>
      )}
    </Overlay>
  );
};
