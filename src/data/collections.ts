import type { ProductId } from '@/types';

export interface Collection {
  id: string;
  title: string;
  description: string;
  productIds: ProductId[];
}

export const collections: Collection[] = [
  {
    id: 'signature',
    title: 'The Signature Collection',
    description: 'Five expressions of invisible luxury — each with its own light, colour and character.',
    productIds: ['noir', 'aurel', 'rouge', 'azur', 'blanc'],
  },
];

export const signatureCollection = collections[0]!;
