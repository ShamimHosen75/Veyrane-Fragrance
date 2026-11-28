import { shipping } from '@/config/shipping';
import type { CustomerDetails, ResolvedBagLine } from '@/types';
import { MAX_QUANTITY, MIN_QUANTITY } from './pricing';

export type FieldErrors = Partial<Record<keyof CustomerDetails | 'items', string>>;

/**
 * Bangladeshi mobile numbers: 01[3-9]XXXXXXXX, optionally prefixed by +88 / 88.
 * Spaces and dashes are ignored.
 */
export const normalizePhone = (raw: string): string => raw.replace(/[\s()-]/g, '');

export const isValidBdPhone = (raw: string): boolean => /^(?:\+?88)?01[3-9]\d{8}$/.test(normalizePhone(raw));

export const validateCustomer = (c: CustomerDetails, lines: ResolvedBagLine[]): FieldErrors => {
  const errors: FieldErrors = {};
  if (c.fullName.trim().length < 2) errors.fullName = 'Please enter your full name.';
  if (!c.phone.trim()) errors.phone = 'Please enter your phone number.';
  else if (!isValidBdPhone(c.phone)) errors.phone = 'Enter a valid mobile number, e.g. 01XXXXXXXXX.';
  const address = c.address.trim();
  if (!address) errors.address = 'Please enter your delivery address.';
  else if (address.length < 10 || !/\s/.test(address))
    errors.address = 'Please include house/road, area and any landmark.';
  if (c.district.trim().length < 2) errors.district = 'Please enter your district or city.';
  if (!shipping.regions.some((r) => r.id === c.deliveryRegionId))
    errors.deliveryRegionId = 'Please choose a delivery area.';
  if (c.notes.length > 500) errors.notes = 'Notes must be 500 characters or fewer.';
  if (lines.length === 0) errors.items = 'Your bag is empty. Add a fragrance to continue.';
  else if (
    lines.some((l) => l.quantity < MIN_QUANTITY || l.quantity > MAX_QUANTITY || !Number.isInteger(l.quantity))
  )
    errors.items = `Quantities must be between ${MIN_QUANTITY} and ${MAX_QUANTITY}.`;
  return errors;
};

export const hasErrors = (e: FieldErrors) => Object.keys(e).length > 0;
