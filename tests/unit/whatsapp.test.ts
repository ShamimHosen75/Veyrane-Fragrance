import { describe, expect, it } from 'vitest';
import { productById } from '@/data/products';
import type { BagLine, CustomerDetails } from '@/types';
import { formatPricePlain } from '@/utils/format';
import { computeTotals, getVariant, resolveBag, unitPrice } from '@/utils/pricing';
import {
  bagEnquiryMessage,
  buildWhatsAppUrl,
  codOrderMessage,
  sanitizeWhatsAppNumber,
  singleProductMessage,
} from '@/utils/whatsapp';

const customer: CustomerDetails = {
  fullName: 'Test Customer',
  phone: '01712345678',
  address: 'House 1, Road 2, Gulshan',
  district: 'Dhaka',
  deliveryRegionId: 'inside-dhaka',
  notes: 'Please call & ring twice',
};

describe('whatsapp', () => {
  it('builds a wa.me click-to-chat URL with an encoded message', () => {
    const url = buildWhatsAppUrl('Hello & welcome\nLine 2', '+880 1712-345678');
    expect(url).toBe(`https://wa.me/8801712345678?text=${encodeURIComponent('Hello & welcome\nLine 2')}`);
    expect(decodeURIComponent(url.split('?text=')[1]!)).toBe('Hello & welcome\nLine 2');
  });

  it('strips non-digits from the configured number', () => {
    expect(sanitizeWhatsAppNumber('+880 (17) 1234-5678')).toBe('8801712345678');
  });

  it('generates the single product message from the selected product and size', () => {
    const p = productById('rouge');
    const v = getVariant(p, '100ml')!;
    const msg = singleProductMessage(p, v, 2);
    expect(msg).toContain('Hello Veyrane Fragrance!');
    expect(msg).toContain('Product: Veyrane ROUGE');
    expect(msg).toContain('Size: 100ml');
    expect(msg).toContain('Quantity: 2');
    expect(msg).toContain(formatPricePlain(unitPrice(v)));
    expect(msg).toContain('Payment Method: Cash on Delivery');
    expect(msg).toContain('Please confirm availability, delivery charges, and the ordering process.');
  });

  it('generates the COD order message from bag contents and customer details', () => {
    const lines: BagLine[] = [
      { kind: 'product', key: 'p:noir:50ml', productId: 'noir', variantId: '50ml', quantity: 1 },
      { kind: 'product', key: 'p:azur:30ml', productId: 'azur', variantId: '30ml', quantity: 2 },
    ];
    const resolved = resolveBag(lines);
    const totals = computeTotals(resolved, customer.deliveryRegionId);
    const msg = codOrderMessage(customer, resolved, totals);
    expect(msg.startsWith('NEW VEYRANE FRAGRANCE ORDER REQUEST')).toBe(true);
    expect(msg).toContain('Customer Name: Test Customer');
    expect(msg).toContain('Phone Number: 01712345678');
    expect(msg).toContain('Delivery Address: House 1, Road 2, Gulshan');
    expect(msg).toContain('1. Veyrane NOIR\nSize: 50ml\nQuantity: 1');
    expect(msg).toContain('2. Veyrane AZUR\nSize: 30ml\nQuantity: 2');
    expect(msg).toContain(`Subtotal: ${formatPricePlain(totals.subtotal)}`);
    expect(msg).toContain('Delivery Charge: BDT 80');
    expect(msg).toContain(`Estimated Total: ${formatPricePlain(totals.total)}`);
    expect(msg).toContain('Additional Notes: Please call & ring twice');
    expect(msg.trim().endsWith('Please confirm my order. Thank you.')).toBe(true);
  });

  it('says "To Be Confirmed" when the delivery charge is not configured', () => {
    const resolved = resolveBag([
      { kind: 'product', key: 'p:noir:50ml', productId: 'noir', variantId: '50ml', quantity: 1 },
    ]);
    const totals = computeTotals(resolved, 'other');
    expect(codOrderMessage({ ...customer, deliveryRegionId: 'other' }, resolved, totals)).toContain(
      'Delivery Charge: To Be Confirmed',
    );
    expect(bagEnquiryMessage(resolved, totals)).toContain('Delivery Charge: To Be Confirmed');
  });
});
