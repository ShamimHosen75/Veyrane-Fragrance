import { useEffect } from 'react';
import { brand } from '@/config/brand';
import { store } from '@/config/store';
import { products } from '@/data/products';
import { unitPrice } from '@/utils/pricing';

/** Injects Product JSON-LD generated from local data (no reviews/ratings markup while reviews are samples). */
export const StructuredData = () => {
  useEffect(() => {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Veyrane Signature Collection',
      itemListElement: products.map((p, i) => {
        const prices = p.variants.map(unitPrice);
        return {
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'Product',
            name: p.name,
            description: p.description,
            image: `${brand.siteUrl}${p.image}`,
            brand: { '@type': 'Brand', name: brand.name },
            category: p.category,
            offers: {
              '@type': 'AggregateOffer',
              priceCurrency: store.currency.code,
              lowPrice: Math.min(...prices),
              highPrice: Math.max(...prices),
              offerCount: p.variants.length,
              availability:
                p.availability === 'out-of-stock'
                  ? 'https://schema.org/OutOfStock'
                  : 'https://schema.org/InStock',
            },
          },
        };
      }),
    };
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.dataset.veyrane = 'products';
    el.textContent = JSON.stringify(data);
    document.head.appendChild(el);
    return () => el.remove();
  }, []);
  return null;
};
