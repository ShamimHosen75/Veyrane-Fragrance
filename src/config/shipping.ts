import type { DeliveryRegion } from '@/types';

/**
 * Delivery configuration. Charges are DEMONSTRATION values: replace them with the
 * seller's real rates. Use `charge: null` for regions where the seller quotes manually.
 */
export const shipping = {
  regions: [
    { id: 'inside-dhaka', label: 'Inside Dhaka City', charge: 80, estimatedDays: '1–2 days' },
    { id: 'dhaka-suburbs', label: 'Dhaka Suburbs', charge: 120, estimatedDays: '2–3 days' },
    { id: 'outside-dhaka', label: 'Outside Dhaka', charge: 150, estimatedDays: '3–5 days' },
    { id: 'other', label: 'Other / Not sure', charge: null, estimatedDays: 'To be confirmed' },
  ] satisfies DeliveryRegion[],
  /** Region used for the bag's estimated total before the customer chooses one. */
  defaultRegionId: 'inside-dhaka',
  /** Order subtotal at or above which delivery is free. null disables free delivery. */
  freeDeliveryThreshold: null as number | null,
  note: 'Final price, delivery charge and availability are confirmed by Veyrane on WhatsApp before dispatch.',
} as const;

export type ShippingConfig = typeof shipping;
