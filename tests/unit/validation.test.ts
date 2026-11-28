import { describe, expect, it } from 'vitest';
import type { CustomerDetails } from '@/types';
import { resolveBag } from '@/utils/pricing';
import { isValidBdPhone, validateCustomer } from '@/utils/validation';

const lines = resolveBag([
  { kind: 'product', key: 'p:noir:50ml', productId: 'noir', variantId: '50ml', quantity: 1 },
]);
const valid: CustomerDetails = {
  fullName: 'Test Customer',
  phone: '01712345678',
  address: 'House 1, Road 2, Gulshan',
  district: 'Dhaka',
  deliveryRegionId: 'inside-dhaka',
  notes: '',
};

describe('validation', () => {
  it.each(['01712345678', '+8801712345678', '8801912345678', '017 1234 5678', '017-1234-5678'])(
    'accepts %s',
    (n) => expect(isValidBdPhone(n)).toBe(true),
  );
  it.each(['', '12345', '01212345678', '0171234567', '+1 555 123 4567', 'abcdefghijk'])('rejects %s', (n) =>
    expect(isValidBdPhone(n)).toBe(false),
  );

  it('passes a complete form', () => {
    expect(validateCustomer(valid, lines)).toEqual({});
  });

  it('flags every missing required field', () => {
    const e = validateCustomer({ ...valid, fullName: '', phone: '', address: '', district: '' }, lines);
    expect(Object.keys(e).sort()).toEqual(['address', 'district', 'fullName', 'phone']);
  });

  it('requires a reasonably complete address', () => {
    expect(validateCustomer({ ...valid, address: 'Dhaka' }, lines).address).toBeTruthy();
  });

  it('rejects unknown delivery regions and empty bags', () => {
    expect(validateCustomer({ ...valid, deliveryRegionId: 'mars' }, lines).deliveryRegionId).toBeTruthy();
    expect(validateCustomer(valid, []).items).toBeTruthy();
  });
});
