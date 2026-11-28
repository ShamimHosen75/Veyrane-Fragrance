import type { Faq } from '@/types';

/**
 * Answers marked [CONFIRM] describe how the website works but the business policy
 * (timelines, returns) must be confirmed by Veyrane before launch.
 */
export const faqs: Faq[] = [
  {
    id: 'how-to-order',
    question: 'How can I place an order?',
    answer:
      'Choose a fragrance and size, add it to your bag, then tap “Cash on Delivery” to enter your delivery details. We prepare a WhatsApp message with your full order — send it and our team will confirm everything with you.',
  },
  {
    id: 'cod',
    question: 'Is Cash on Delivery available?',
    answer:
      'Yes. Cash on Delivery is our ordering method: you pay in cash when your order arrives. Your order request is confirmed by our team on WhatsApp before dispatch.',
  },
  {
    id: 'whatsapp',
    question: 'How do I order through WhatsApp?',
    answer:
      'Tap “Order on WhatsApp” on any fragrance or in your bag. WhatsApp opens with a ready-made message listing your selection. Just press send. If WhatsApp does not open, use the “Copy order details” button and paste the message to us.',
  },
  {
    id: 'sizes',
    question: 'What fragrance sizes are available?',
    answer:
      'Most fragrances come in 30ml, 50ml and 100ml. The sizes shown for each fragrance are the ones currently offered.',
  },
  {
    id: 'delivery-time',
    question: 'How long does delivery take?',
    answer:
      '[CONFIRM] Estimated delivery times are shown at checkout for each delivery area. Our team confirms the exact timing when confirming your order.',
  },
  {
    id: 'choose',
    question: 'How can I select the right fragrance?',
    answer:
      'Explore each fragrance’s notes pyramid on this page — top, heart and base. Prefer warmth and depth? Try NOIR or AUREL. Fresh and bright? AZUR. Soft and floral? BLANC or ROUGE. You can also message us on WhatsApp for a personal recommendation.',
  },
  {
    id: 'returns',
    question: 'What is the return policy?',
    answer:
      '[CONFIRM] Our return and replacement policy will be published here. Please contact us on WhatsApp with any concern about your order.',
  },
  {
    id: 'bundles',
    question: 'Can I purchase fragrance bundles?',
    answer:
      'Yes. Gift sets and bundles are listed in the Gift Sets section and can be added to your bag or ordered directly on WhatsApp.',
  },
];
