export type ProductId = 'noir' | 'aurel' | 'rouge' | 'azur' | 'blanc';

export type Availability = 'in-stock' | 'limited' | 'pre-order' | 'out-of-stock';

export type FragranceCategory = 'Eau de Parfum' | 'Extrait de Parfum' | 'Eau de Toilette';

export type SizeMl = 30 | 50 | 100;

export interface ProductVariant {
  /** Unique within the product, e.g. "50ml" */
  id: string;
  sizeMl: SizeMl;
  /** Price in the store's minor-less currency unit (e.g. BDT taka) */
  price: number;
  /** Optional discounted price; must be lower than price when set */
  salePrice?: number;
  available: boolean;
}

export interface Note {
  name: string;
  /** Short sensory description shown in the notes pyramid */
  description: string;
}

export interface BottleTheme {
  /** Liquid / glass tint */
  bottleColor: string;
  /** Secondary liquid tone used for depth gradients */
  liquidDeep: string;
  /** Metal accent for the cap and collar */
  metalColor: string;
  /** Label paper colour */
  labelColor: string;
  /** Label ink colour */
  labelInk: string;
  /** Base page background while the product is active */
  backgroundColor: string;
  /** Radial glow colour behind the bottle */
  glowColor: string;
  /** Foreground text colour that reads well on backgroundColor */
  textColor: string;
  /** Accent colour for UI chips while the product is active */
  accentColor: string;
}

export type LightingPresetId = 'noir' | 'amber' | 'ruby' | 'oceanic' | 'pearl';

export interface Product {
  id: ProductId;
  slug: string;
  name: string;
  /** Short display name, e.g. "NOIR" */
  shortName: string;
  tagline: string;
  description: string;
  category: FragranceCategory;
  /** Audience descriptor such as "Unisex" */
  gender: string;
  /** Scent family used in filters and copy */
  family: string;
  variants: ProductVariant[];
  /** Default variant id to preselect */
  defaultVariantId: string;
  image: string;
  imageAlt: string;
  /** Optional GLB path in /public/models. When empty the procedural bottle is used. */
  modelPath?: string;
  theme: BottleTheme;
  lightingPreset: LightingPresetId;
  topNotes: Note[];
  heartNotes: Note[];
  baseNotes: Note[];
  availability: Availability;
  /** Mood words shown as small chips */
  mood: string[];
}

export interface Bundle {
  id: string;
  name: string;
  description: string;
  items: { productId: ProductId; variantId: string; quantity: number }[];
  /** Bundle price. If omitted, the sum of item prices is used and no discount is shown. */
  price?: number;
  image?: string;
  available: boolean;
}

export interface Review {
  id: string;
  name: string;
  location?: string;
  rating: 1 | 2 | 3 | 4 | 5;
  productId: ProductId;
  content: string;
  image?: string;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
}

export interface DeliveryRegion {
  id: string;
  label: string;
  /** null means "to be confirmed by the seller" */
  charge: number | null;
  estimatedDays: string;
}

export type BagLine =
  | {
      kind: 'product';
      /** `p:${productId}:${variantId}` */
      key: string;
      productId: ProductId;
      variantId: string;
      quantity: number;
    }
  | {
      kind: 'bundle';
      /** `b:${bundleId}` */
      key: string;
      bundleId: string;
      quantity: number;
    };

/** A bag line resolved against the local catalogue (prices always come from config). */
export interface ResolvedBagLine {
  key: string;
  kind: BagLine['kind'];
  title: string;
  subtitle: string;
  image: string;
  quantity: number;
  unitPrice: number;
  /** Original price before discount, when one applies */
  compareAtUnitPrice?: number;
  lineTotal: number;
  /** Variant options the customer may switch to (product lines only) */
  sizeOptions?: { id: string; label: string; available: boolean }[];
  variantId?: string;
  productId?: ProductId;
  bundleId?: string;
}

export interface CustomerDetails {
  fullName: string;
  phone: string;
  address: string;
  district: string;
  deliveryRegionId: string;
  notes: string;
}
