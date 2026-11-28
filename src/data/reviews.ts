import type { Review } from '@/types';

/**
 * SAMPLE REVIEWS — demonstration copy only. These are not real customers.
 * While `store.reviewsAreSamples` is true the section is visibly labelled as sample content.
 * Replace with genuine, approved reviews (or set `store.showReviews = false`) before launch.
 */
export const reviews: Review[] = [
  {
    id: 'r1',
    name: 'Sample Customer A',
    location: 'Dhaka',
    rating: 5,
    productId: 'noir',
    content:
      'Placeholder review text. Describe how NOIR felt on a real customer — the opening, the dry-down and the compliments.',
  },
  {
    id: 'r2',
    name: 'Sample Customer B',
    location: 'Chattogram',
    rating: 5,
    productId: 'rouge',
    content: 'Placeholder review text. A genuine ROUGE review will appear here once approved by Veyrane.',
  },
  {
    id: 'r3',
    name: 'Sample Customer C',
    location: 'Sylhet',
    rating: 4,
    productId: 'azur',
    content:
      'Placeholder review text. Replace with a real customer’s words about AZUR and their ordering experience.',
  },
  {
    id: 'r4',
    name: 'Sample Customer D',
    location: 'Khulna',
    rating: 5,
    productId: 'aurel',
    content:
      'Placeholder review text. Real feedback about AUREL — warmth, presence, packaging — belongs here.',
  },
];
