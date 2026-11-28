import { store } from '@/config/store';

const numberFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** Formats an amount in the configured store currency, e.g. "৳ 3,450". */
export const formatPrice = (amount: number, currency = store.currency): string =>
  `${currency.symbol} ${numberFormatter.format(Math.round(amount))}`;

/** Plain-text price for messages where some symbols may not render, e.g. "BDT 3,450". */
export const formatPricePlain = (amount: number, currency = store.currency): string =>
  `${currency.code} ${numberFormatter.format(Math.round(amount))}`;
