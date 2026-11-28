import { describe, expect, it } from 'vitest';
import { products } from '@/data/products';
import { isPlaceholderWhatsApp, store } from '@/config/store';
import { ingredientKind } from '@/utils/ingredients';
import { validateCatalogue } from '@/utils/validateCatalogue';

describe('local configuration', () => {
  it('has no catalogue problems', () => {
    expect(validateCatalogue()).toEqual([]);
  });

  it('ships five demonstration fragrances with the required fields', () => {
    expect(products.map((p) => p.shortName)).toEqual(['NOIR', 'AUREL', 'ROUGE', 'AZUR', 'BLANC']);
    for (const p of products) {
      expect(p.tagline).toBeTruthy();
      expect(p.image).toMatch(/^\/images\/products\/.+\.webp$/);
      expect(p.lightingPreset).toBeTruthy();
    }
  });

  it('uses a placeholder WhatsApp number, never an invented real one', () => {
    expect(isPlaceholderWhatsApp(store.whatsappNumber)).toBe(true);
    expect(store.currency.code).toBe('BDT');
  });

  it('maps note names to ingredient illustrations', () => {
    expect(ingredientKind('Damask Rose')).toBe('flower');
    expect(ingredientKind('Ambergris Accord')).toBe('musk');
    expect(ingredientKind('Amber')).toBe('resin');
    expect(ingredientKind('Bergamot')).toBe('citrus');
    expect(ingredientKind('Oud')).toBe('wood');
  });
});
