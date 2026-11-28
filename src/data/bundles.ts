import type { Bundle } from '@/types';

/**
 * DEMONSTRATION bundles. A `price` lower than the sum of items is shown as a saving;
 * leave `price` undefined to sell at the plain sum without showing a discount.
 */
export const bundles: Bundle[] = [
  {
    id: 'duo-night-day',
    name: 'The Night & Day Duo',
    description: 'NOIR for the evening, AZUR for the morning. Two moods, one gift box.',
    items: [
      { productId: 'noir', variantId: '50ml', quantity: 1 },
      { productId: 'azur', variantId: '50ml', quantity: 1 },
    ],
    price: 6450,
    available: true,
  },
  {
    id: 'duo-romance',
    name: 'The Romance Duo',
    description: 'ROUGE and BLANC — a ruby evening and a silk-soft morning, paired.',
    items: [
      { productId: 'rouge', variantId: '50ml', quantity: 1 },
      { productId: 'blanc', variantId: '50ml', quantity: 1 },
    ],
    price: 6550,
    available: true,
  },
  {
    id: 'discovery-five',
    name: 'The Complete Signature',
    description: 'All five signatures in 30ml, presented in the Veyrane keepsake box.',
    items: [
      { productId: 'noir', variantId: '30ml', quantity: 1 },
      { productId: 'aurel', variantId: '30ml', quantity: 1 },
      { productId: 'rouge', variantId: '30ml', quantity: 1 },
      { productId: 'azur', variantId: '30ml', quantity: 1 },
      { productId: 'blanc', variantId: '30ml', quantity: 1 },
    ],
    available: true,
  },
];
