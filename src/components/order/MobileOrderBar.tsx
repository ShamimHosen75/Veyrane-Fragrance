import { Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { WhatsAppIcon } from '@/components/ui/Icons';
import { useActiveProduct } from '@/hooks/useActiveProduct';
import { useOrderActions } from '@/hooks/useOrderActions';
import { track } from '@/lib/analytics';
import { useUi } from '@/stores/uiStore';
import { formatPrice } from '@/utils/format';
import { inertProps } from '@/utils/inert';
import { unitPrice } from '@/utils/pricing';
import { buildWhatsAppUrl, singleProductMessage } from '@/utils/whatsapp';

/**
 * Sticky mobile ordering bar. Appears after the hero, hides near the footer/contact
 * area and whenever an overlay is open so it never covers content that needs it.
 */
export const MobileOrderBar = () => {
  const { product, variant } = useActiveProduct();
  const { buyNowCod } = useOrderActions();
  const overlayOpen = useUi(
    (s) =>
      s.bagOpen || s.checkout !== null || s.quickViewProductId !== null || s.mobileNavOpen || s.viewerOpen,
  );
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const vh = window.innerHeight;
      const experience = document.getElementById('top');
      const contact = document.getElementById('contact');
      // the pinned experience has its own ordering panel, so the bar waits until it ends
      const pastExperience = experience
        ? experience.getBoundingClientRect().bottom < vh * 0.5
        : window.scrollY > vh;
      const nearEnd = contact ? contact.getBoundingClientRect().top < vh * 0.8 : false;
      setVisible(pastExperience && !nearEnd);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const show = visible && !overlayOpen;
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-bronze-border/70 bg-obsidian/92 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md transition-transform duration-500 ease-luxe md:hidden ${show ? 'translate-y-0' : 'translate-y-full'}`}
      aria-hidden={!show}
      {...inertProps(!show)}
      data-testid="mobile-order-bar"
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg leading-tight">{product.name}</p>
          <p className="tabular text-xs text-taupe">
            {variant.sizeMl}ml · {formatPrice(unitPrice(variant))}
          </p>
        </div>
        <a
          href={buildWhatsAppUrl(singleProductMessage(product, variant, 1))}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[3px] border border-whatsapp/70"
          aria-label={`Order ${product.name} on WhatsApp`}
          onClick={() => track('whatsapp_order_click', { source: 'mobile-bar' })}
        >
          <WhatsAppIcon className="text-whatsapp" width={20} height={20} />
        </a>
        <button
          type="button"
          className="btn-gold min-h-[48px] shrink-0 px-4"
          onClick={() => buyNowCod(product, variant, 1)}
        >
          <Truck size={15} aria-hidden /> COD
        </button>
      </div>
    </div>
  );
};
