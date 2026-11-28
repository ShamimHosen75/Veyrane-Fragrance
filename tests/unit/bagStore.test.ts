import { beforeEach, describe, expect, it } from 'vitest';
import { useBag } from '@/stores/bagStore';

describe('bag store', () => {
  beforeEach(() => {
    localStorage.clear();
    useBag.setState({ lines: [] });
  });

  it('adds products and merges the same size', () => {
    useBag.getState().addProduct('noir', '50ml', 1);
    useBag.getState().addProduct('noir', '50ml', 2);
    expect(useBag.getState().lines).toEqual([
      { kind: 'product', key: 'p:noir:50ml', productId: 'noir', variantId: '50ml', quantity: 3 },
    ]);
  });

  it('ignores unknown products and sizes', () => {
    useBag.getState().addProduct('noir', '75ml');
    useBag.getState().addBundle('nope');
    expect(useBag.getState().lines).toHaveLength(0);
  });

  it('updates quantity within limits and removes lines', () => {
    useBag.getState().addProduct('azur', '30ml', 1);
    useBag.getState().setQuantity('p:azur:30ml', 50);
    expect(useBag.getState().lines[0]!.quantity).toBe(10);
    useBag.getState().remove('p:azur:30ml');
    expect(useBag.getState().lines).toHaveLength(0);
  });

  it('changes size and merges into an existing line of that size', () => {
    useBag.getState().addProduct('rouge', '30ml', 1);
    useBag.getState().addProduct('rouge', '50ml', 2);
    useBag.getState().changeVariant('p:rouge:30ml', '50ml');
    expect(useBag.getState().lines).toEqual([
      { kind: 'product', key: 'p:rouge:50ml', productId: 'rouge', variantId: '50ml', quantity: 3 },
    ]);
  });

  it('persists to localStorage', () => {
    useBag.getState().addProduct('blanc', '30ml', 1);
    const saved = JSON.parse(localStorage.getItem('veyrane:bag')!);
    expect(saved.state.lines[0].productId).toBe('blanc');
  });

  it('clears the bag', () => {
    useBag.getState().addBundle('duo-romance');
    useBag.getState().clear();
    expect(useBag.getState().lines).toEqual([]);
  });
});
