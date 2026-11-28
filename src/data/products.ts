import type { Product, ProductId } from '@/types';

/**
 * DEMONSTRATION CATALOGUE
 * Names, notes, descriptions and prices below are concept data for the website build.
 * They are not approved commercial information. Edit freely — components read only from here.
 */
const sizes = (
  p30: number | null,
  p50: number | null,
  p100: number | null,
  sale?: Partial<Record<30 | 50 | 100, number>>,
) =>
  (
    [
      [30, p30],
      [50, p50],
      [100, p100],
    ] as const
  )
    .filter((entry): entry is readonly [30 | 50 | 100, number] => entry[1] !== null)
    .map(([ml, price]) => ({
      id: `${ml}ml`,
      sizeMl: ml,
      price,
      salePrice: sale?.[ml],
      available: true,
    }));

export const products: Product[] = [
  {
    id: 'noir',
    slug: 'veyrane-noir',
    name: 'Veyrane NOIR',
    shortName: 'NOIR',
    tagline: 'Power in Silence.',
    description:
      'A dark, composed signature for evenings that do not need announcing. Smoked oud meets warm amber and supple leather, softened by a whisper of spice.',
    category: 'Eau de Parfum',
    gender: 'Unisex',
    family: 'Woody · Leather',
    variants: sizes(2450, 3450, 5950),
    defaultVariantId: '50ml',
    image: '/images/products/noir.webp',
    imageAlt: 'Veyrane NOIR bottle in smoked black glass with a champagne-gold cap',
    theme: {
      bottleColor: '#2a2420',
      liquidDeep: '#0d0a08',
      metalColor: '#C6A477',
      labelColor: '#14110f',
      labelInk: '#E4C8A0',
      backgroundColor: '#100E0C',
      glowColor: '#6b5236',
      textColor: '#F5EEE5',
      accentColor: '#C6A477',
    },
    lightingPreset: 'noir',
    topNotes: [
      { name: 'Black Pepper', description: 'A dry, sparkling spark of spice.' },
      { name: 'Cardamom', description: 'Cool, aromatic and quietly green.' },
    ],
    heartNotes: [
      { name: 'Oud', description: 'Deep, resinous wood with a smoky edge.' },
      { name: 'Leather', description: 'Supple, polished and warm to the touch.' },
    ],
    baseNotes: [
      { name: 'Amber', description: 'A glowing, honeyed warmth.' },
      { name: 'Vetiver', description: 'Earthy roots that ground the composition.' },
    ],
    availability: 'in-stock',
    mood: ['Evening', 'Magnetic', 'Intense'],
  },
  {
    id: 'aurel',
    slug: 'veyrane-aurel',
    name: 'Veyrane AUREL',
    shortName: 'AUREL',
    tagline: 'The Essence of Royalty.',
    description:
      'Liquid gold in fragrance form. Precious saffron unfolds over creamy sandalwood and a slow, golden vanilla that lingers like candlelight.',
    category: 'Eau de Parfum',
    gender: 'Unisex',
    family: 'Amber · Spicy',
    variants: sizes(2650, 3750, 6450),
    defaultVariantId: '50ml',
    image: '/images/products/aurel.webp',
    imageAlt: 'Veyrane AUREL bottle filled with amber liquid and a polished gold cap',
    theme: {
      bottleColor: '#d08a2c',
      liquidDeep: '#7a3f0c',
      metalColor: '#E4C8A0',
      labelColor: '#1b130a',
      labelInk: '#E4C8A0',
      backgroundColor: '#1A1209',
      glowColor: '#b07a30',
      textColor: '#F5EEE5',
      accentColor: '#E4C8A0',
    },
    lightingPreset: 'amber',
    topNotes: [
      { name: 'Saffron', description: 'Rare threads of warm, leathery spice.' },
      { name: 'Pink Pepper', description: 'A rosy, bright lift.' },
    ],
    heartNotes: [
      { name: 'Rose Absolute', description: 'Velvet petals with a honeyed depth.' },
      { name: 'Orris', description: 'Powdery and refined.' },
    ],
    baseNotes: [
      { name: 'Vanilla', description: 'Golden, creamy and slow.' },
      { name: 'Sandalwood', description: 'Smooth, milky wood.' },
    ],
    availability: 'in-stock',
    mood: ['Opulent', 'Warm', 'Celebration'],
  },
  {
    id: 'rouge',
    slug: 'veyrane-rouge',
    name: 'Veyrane ROUGE',
    shortName: 'ROUGE',
    tagline: 'Desire Without Words.',
    description:
      'A sensual ruby accord. Dark rose and black cherry bloom over a skin-close musk, leaving a trail that feels intimate and unforgettable.',
    category: 'Eau de Parfum',
    gender: 'For Her',
    family: 'Floral · Fruity',
    variants: sizes(2550, 3550, 6150),
    defaultVariantId: '50ml',
    image: '/images/products/rouge.webp',
    imageAlt: 'Veyrane ROUGE bottle in deep ruby glass with a rose-gold cap',
    theme: {
      bottleColor: '#8a1f33',
      liquidDeep: '#3d0814',
      metalColor: '#D9A38C',
      labelColor: '#1d0b10',
      labelInk: '#F0C9B8',
      backgroundColor: '#180A0E',
      glowColor: '#7a2238',
      textColor: '#F5EEE5',
      accentColor: '#D9A38C',
    },
    lightingPreset: 'ruby',
    topNotes: [
      { name: 'Black Cherry', description: 'Juicy, dark and slightly bitter.' },
      { name: 'Mandarin', description: 'A sunny citrus spark.' },
    ],
    heartNotes: [
      { name: 'Damask Rose', description: 'Lush, deep and romantic.' },
      { name: 'Peony', description: 'Soft, airy petals.' },
    ],
    baseNotes: [
      { name: 'Musk', description: 'Clean, warm skin.' },
      { name: 'Patchouli', description: 'A dark, velvety earth.' },
    ],
    availability: 'in-stock',
    mood: ['Sensual', 'Romantic', 'Night'],
  },
  {
    id: 'azur',
    slug: 'veyrane-azur',
    name: 'Veyrane AZUR',
    shortName: 'AZUR',
    tagline: 'Beyond the Horizon.',
    description:
      'Open water at first light. Sparkling bergamot and a cool marine accord drift over dry cedarwood for a fresh, confident clarity.',
    category: 'Eau de Parfum',
    gender: 'For Him',
    family: 'Aquatic · Citrus',
    variants: sizes(2350, 3350, 5750),
    defaultVariantId: '50ml',
    image: '/images/products/azur.webp',
    imageAlt: 'Veyrane AZUR bottle in midnight-blue glass with a platinum-silver cap',
    theme: {
      bottleColor: '#2b6aa3',
      liquidDeep: '#0b2440',
      metalColor: '#C9CED6',
      labelColor: '#0c1420',
      labelInk: '#DCE3EC',
      backgroundColor: '#0A0F16',
      glowColor: '#2a5c8a',
      textColor: '#F2F5F8',
      accentColor: '#AFC3D6',
    },
    lightingPreset: 'oceanic',
    topNotes: [
      { name: 'Bergamot', description: 'Bright, bitter-sweet citrus.' },
      { name: 'Sea Salt', description: 'A mineral, sun-dried freshness.' },
    ],
    heartNotes: [
      { name: 'Marine Accord', description: 'Cool spray off open water.' },
      { name: 'Lavender', description: 'Aromatic and clean.' },
    ],
    baseNotes: [
      { name: 'Cedarwood', description: 'Dry, pencil-shaving wood.' },
      { name: 'Ambergris Accord', description: 'Salty, luminous warmth.' },
    ],
    availability: 'in-stock',
    mood: ['Fresh', 'Daytime', 'Confident'],
  },
  {
    id: 'blanc',
    slug: 'veyrane-blanc',
    name: 'Veyrane BLANC',
    shortName: 'BLANC',
    tagline: 'Elegance in Its Purest Form.',
    description:
      'Silk on skin. Luminous jasmine and powdery iris rest on a cloud of white musk — soft, polished and endlessly graceful.',
    category: 'Eau de Parfum',
    gender: 'For Her',
    family: 'White Floral · Musk',
    variants: sizes(2450, 3450, null),
    defaultVariantId: '50ml',
    image: '/images/products/blanc.webp',
    imageAlt: 'Veyrane BLANC bottle in pearl-white glass with a champagne-gold cap',
    theme: {
      bottleColor: '#f3ebe0',
      liquidDeep: '#d8c9b2',
      metalColor: '#C9A877',
      labelColor: '#f8f3ec',
      labelInk: '#6d5638',
      // Dark pearl-graphite stage so BLANC sits on the same dark luxury theme as the
      // rest of the site. Change backgroundColor / glowColor here to tune it.
      backgroundColor: '#16130F',
      glowColor: '#7d6f5c',
      textColor: '#F5EEE5',
      accentColor: '#E3CFAE',
    },
    lightingPreset: 'pearl',
    topNotes: [
      { name: 'Pear Blossom', description: 'Crisp and dewy.' },
      { name: 'Neroli', description: 'Luminous orange blossom.' },
    ],
    heartNotes: [
      { name: 'Jasmine', description: 'Radiant, creamy white petals.' },
      { name: 'Iris', description: 'Powdery, cool and refined.' },
    ],
    baseNotes: [
      { name: 'White Musk', description: 'A clean, soft-focus glow.' },
      { name: 'Cashmeran', description: 'A woody, velvety softness.' },
    ],
    availability: 'limited',
    mood: ['Soft', 'Daytime', 'Graceful'],
  },
];

export const productById = (id: ProductId): Product => {
  const product = products.find((p) => p.id === id);
  if (!product) throw new Error(`Unknown product id: ${id}`);
  return product;
};

export const findProduct = (id: string): Product | undefined => products.find((p) => p.id === id);

export const productIds = products.map((p) => p.id);
