import { useState } from 'react';
import { analyticsConfigured, getConsent, setConsent } from '@/lib/analytics';

/** Shown only when an analytics/marketing ID is configured and the visitor hasn't chosen yet. */
export const ConsentBanner = () => {
  const [visible, setVisible] = useState(() => analyticsConfigured() && getConsent() === null);
  if (!visible) return null;
  const choose = (v: 'granted' | 'denied') => {
    setConsent(v);
    setVisible(false);
  };
  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-4 z-[70] max-w-md rounded-md border border-bronze-border bg-[#171411]/95 p-5 text-sm shadow-2xl backdrop-blur md:right-auto"
    >
      <p className="text-ivory/85">
        We use optional analytics to understand how visitors explore Veyrane. No data is collected unless you
        allow it.
      </p>
      <div className="mt-4 flex gap-2">
        <button type="button" className="btn-gold min-h-[40px] px-4" onClick={() => choose('granted')}>
          Allow
        </button>
        <button type="button" className="btn-outline min-h-[40px] px-4" onClick={() => choose('denied')}>
          Decline
        </button>
      </div>
    </div>
  );
};
