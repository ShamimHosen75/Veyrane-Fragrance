/**
 * Store configuration.
 *
 * Every value marked PLACEHOLDER must be replaced with real business information
 * before launch. Nothing here is a real phone number, address or account.
 */
export interface SocialLink {
  id: 'facebook' | 'instagram' | 'tiktok';
  label: string;
  url: string;
}

export interface StoreConfig {
  brandName: string;
  /** International format, digits only, no "+" — used for https://wa.me/<number>. PLACEHOLDER. */
  whatsappNumber: string;
  /** Human readable phone shown on the page. PLACEHOLDER. */
  businessPhone: string;
  email: string;
  address: string | null;
  currency: { code: string; symbol: string; locale: string };
  socials: SocialLink[];
  orderInstructions: string[];
  /** Set to true once the placeholders above have been replaced with real details. */
  contactDetailsVerified: boolean;
  /** Pricing shown on the site is demonstration data until this is true. */
  pricingApproved: boolean;
  /** Show the reviews section. Reviews must be genuine (or clearly labelled demonstration content). */
  showReviews: boolean;
  /** true while reviews in src/data/reviews.ts are sample copy, adds a visible "sample" label */
  reviewsAreSamples: boolean;
  analytics: {
    ga4MeasurementId: string;
    gtmContainerId: string;
    metaPixelId: string;
  };
}

export const store: StoreConfig = {
  brandName: 'Veyrane Fragrance',
  whatsappNumber: '8801XXXXXXXXX',
  businessPhone: '+880 1XXX-XXXXXX',
  email: 'hello@example.com',
  address: null,
  currency: { code: 'BDT', symbol: '৳', locale: 'en-BD' },
  socials: [
    { id: 'instagram', label: 'Instagram', url: 'https://instagram.com/' },
    { id: 'facebook', label: 'Facebook', url: 'https://facebook.com/' },
  ],
  orderInstructions: [
    'Choose your fragrance, size and quantity, then add it to your bag.',
    'Tap Cash on Delivery and fill in your delivery details, or order directly on WhatsApp.',
    'Send the prepared WhatsApp message. Our team confirms price, delivery charge and availability before dispatch.',
    'Pay in cash when your order arrives.',
  ],
  contactDetailsVerified: false,
  pricingApproved: false,
  showReviews: true,
  reviewsAreSamples: true,
  analytics: {
    ga4MeasurementId: '',
    gtmContainerId: '',
    metaPixelId: '',
  },
};

/** True when the WhatsApp number is still the documented placeholder. */
export const isPlaceholderWhatsApp = (n: string = store.whatsappNumber): boolean => /x/i.test(n);
