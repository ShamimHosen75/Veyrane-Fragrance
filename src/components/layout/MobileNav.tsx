import { motion } from 'motion/react';
import { Overlay } from '@/components/ui/Overlay';
import { WhatsAppIcon } from '@/components/ui/Icons';
import { NAV_LINKS } from '@/config/navigation';
import { useUi } from '@/stores/uiStore';
import { buildWhatsAppUrl, enquiryMessage } from '@/utils/whatsapp';
import { brand } from '@/config/brand';

export const MobileNav = () => {
  const open = useUi((s) => s.mobileNavOpen);
  const setOpen = useUi((s) => s.setMobileNavOpen);
  return (
    <Overlay
      open={open}
      onClose={() => setOpen(false)}
      title="Menu"
      variant="fullscreen"
      className="bg-obsidian"
    >
      <nav aria-label="Mobile" className="flex min-h-full flex-col justify-between px-8 pb-10 pt-6">
        <ul className="space-y-2">
          {NAV_LINKS.map((l, i) => (
            <motion.li
              key={l.href}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + i * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex items-baseline gap-4 py-2 font-display text-[2.4rem] font-medium leading-tight text-ivory transition-colors hover:text-gold"
              >
                <span className="tabular font-sans text-[0.65rem] tracking-wide2 text-champagne">
                  0{i + 1}
                </span>
                {l.label}
              </a>
            </motion.li>
          ))}
        </ul>
        <div className="mt-10 space-y-3">
          <a href="#product" onClick={() => setOpen(false)} className="btn-gold w-full">
            Order Now
          </a>
          <a
            href={buildWhatsAppUrl(enquiryMessage('choosing a fragrance'))}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp w-full"
          >
            <WhatsAppIcon className="text-whatsapp" /> Chat on WhatsApp
          </a>
          <p className="pt-4 text-center font-display text-lg italic text-taupe">{brand.tagline}</p>
        </div>
      </nav>
    </Overlay>
  );
};
