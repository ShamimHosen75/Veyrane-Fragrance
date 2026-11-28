import { store } from '@/config/store';

/**
 * Privacy-aware analytics facade.
 * - Nothing loads unless an ID is configured in src/config/store.ts AND the visitor consented.
 * - Events are always pushed to an in-memory log (window.__veyraneEvents) for QA/testing.
 * - A WhatsApp click or COD request is NOT a purchase; we never send "Purchase" events.
 */
export type AnalyticsEvent =
  | 'view_item'
  | 'switch_product'
  | 'add_to_bag'
  | 'open_bag'
  | 'open_cod_form'
  | 'cod_order_request'
  | 'whatsapp_order_click';

type Payload = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    __veyraneEvents?: { event: AnalyticsEvent; payload: Payload; at: number }[];
  }
}

const CONSENT_KEY = 'veyrane:analytics-consent';

export const analyticsConfigured = (): boolean =>
  Boolean(store.analytics.ga4MeasurementId || store.analytics.gtmContainerId || store.analytics.metaPixelId);

export const getConsent = (): 'granted' | 'denied' | null => {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
};

let loaded = false;

const injectScript = (src: string) => {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
};

const loadVendors = () => {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  const { ga4MeasurementId, gtmContainerId, metaPixelId } = store.analytics;
  window.dataLayer = window.dataLayer ?? [];
  if (gtmContainerId) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    injectScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmContainerId)}`);
  }
  if (ga4MeasurementId) {
    injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4MeasurementId)}`);
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer!.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', ga4MeasurementId, { anonymize_ip: true });
  }
  if (metaPixelId) {
    const queue: unknown[][] = [];
    const fbq = (...args: unknown[]) => queue.push(args);
    window.fbq = fbq;
    injectScript('https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', metaPixelId);
    fbq('track', 'PageView');
  }
};

export const setConsent = (value: 'granted' | 'denied') => {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* storage unavailable */
  }
  if (value === 'granted' && analyticsConfigured()) loadVendors();
};

export const initAnalytics = () => {
  if (analyticsConfigured() && getConsent() === 'granted') loadVendors();
};

const META_EVENT: Partial<Record<AnalyticsEvent, string>> = {
  view_item: 'ViewContent',
  add_to_bag: 'AddToCart',
  open_cod_form: 'InitiateCheckout',
  whatsapp_order_click: 'Contact',
  cod_order_request: 'Lead',
};

export const track = (event: AnalyticsEvent, payload: Payload = {}) => {
  if (typeof window === 'undefined') return;
  window.__veyraneEvents = window.__veyraneEvents ?? [];
  window.__veyraneEvents.push({ event, payload, at: Date.now() });
  if (!loaded) return;
  window.dataLayer?.push({ event: `veyrane_${event}`, ...payload });
  window.gtag?.('event', event, payload);
  const metaEvent = META_EVENT[event];
  if (metaEvent) window.fbq?.('track', metaEvent, payload);
};
