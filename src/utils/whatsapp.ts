import { shipping } from '@/config/shipping';
import { store } from '@/config/store';
import type { CustomerDetails, Product, ProductVariant, ResolvedBagLine } from '@/types';
import { formatPricePlain } from './format';
import type { Totals } from './pricing';
import { unitPrice } from './pricing';

/** Digits only — wa.me requires the full international number without "+", spaces or dashes. */
export const sanitizeWhatsAppNumber = (n: string): string => n.replace(/\D/g, '');

/** Builds an official click-to-chat link: https://wa.me/PHONE_NUMBER?text=ENCODED_MESSAGE */
export const buildWhatsAppUrl = (message: string, phone: string = store.whatsappNumber): string => {
  const digits = sanitizeWhatsAppNumber(phone);
  const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(message)}`;
};

export const singleProductMessage = (product: Product, variant: ProductVariant, quantity: number): string => {
  const price = unitPrice(variant);
  return [
    `Hello ${store.brandName}!`,
    'I would like to order the following fragrance:',
    `Product: ${product.name}`,
    `Size: ${variant.sizeMl}ml`,
    `Quantity: ${quantity}`,
    `Product Price: ${formatPricePlain(price)}${quantity > 1 ? ` each (${formatPricePlain(price * quantity)} total)` : ''}`,
    'Payment Method: Cash on Delivery',
    'Please confirm availability, delivery charges, and the ordering process.',
    'Thank you.',
  ].join('\n');
};

const linesBlock = (lines: ResolvedBagLine[]) =>
  lines
    .map((l, i) => {
      const size = l.kind === 'product' ? (l.subtitle.split(' · ')[0] ?? '') : `Bundle (${l.subtitle})`;
      return [
        `${i + 1}. ${l.title}`,
        `Size: ${size}`,
        `Quantity: ${l.quantity}`,
        `Price: ${formatPricePlain(l.lineTotal)}${l.quantity > 1 ? ` (${formatPricePlain(l.unitPrice)} each)` : ''}`,
      ].join('\n');
    })
    .join('\n');

const deliveryText = (delivery: number | null) =>
  delivery === null ? 'To Be Confirmed' : delivery === 0 ? 'Free' : formatPricePlain(delivery);

/** Bag order without customer details (from the bag drawer "Order on WhatsApp"). */
export const bagEnquiryMessage = (lines: ResolvedBagLine[], totals: Totals): string =>
  [
    `Hello ${store.brandName}!`,
    'I would like to order the following:',
    '',
    'Ordered Products:',
    linesBlock(lines),
    '',
    `Subtotal: ${formatPricePlain(totals.subtotal)}`,
    `Delivery Charge: ${deliveryText(totals.delivery)} (estimate)`,
    `Estimated Total: ${formatPricePlain(totals.total)}`,
    'Payment Method: Cash on Delivery',
    '',
    'Please confirm availability, delivery charges, and the ordering process. Thank you.',
  ].join('\n');

/** Full COD order request generated from the checkout form. */
export const codOrderMessage = (
  customer: CustomerDetails,
  lines: ResolvedBagLine[],
  totals: Totals,
): string => {
  const region = shipping.regions.find((r) => r.id === customer.deliveryRegionId);
  return [
    'NEW VEYRANE FRAGRANCE ORDER REQUEST',
    '',
    `Customer Name: ${customer.fullName.trim()}`,
    `Phone Number: ${customer.phone.trim()}`,
    `Delivery Address: ${customer.address.trim()}`,
    `District / City: ${customer.district.trim()}`,
    `Delivery Area: ${region?.label ?? 'To Be Confirmed'}`,
    '',
    'Ordered Products:',
    linesBlock(lines),
    '',
    `Subtotal: ${formatPricePlain(totals.subtotal)}`,
    `Delivery Charge: ${deliveryText(totals.delivery)}`,
    `Estimated Total: ${formatPricePlain(totals.total)}`,
    'Payment Method: Cash on Delivery',
    `Additional Notes: ${customer.notes.trim() || 'None'}`,
    '',
    'Please confirm my order. Thank you.',
  ].join('\n');
};

/** Generic enquiry used by the contact section. */
export const enquiryMessage = (topic: string): string =>
  `Hello ${store.brandName}! I have a question about: ${topic}.`;

/**
 * Opens WhatsApp in a new tab/app. Returns false if the browser blocked the popup,
 * so the UI can point the customer to the link / copy fallback.
 */
export const openWhatsApp = (url: string): boolean => {
  try {
    const w = window.open(url, '_blank');
    if (!w) return false;
    w.opener = null;
    return true;
  } catch {
    return false;
  }
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
};
