import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '@/components/ui/Icons';
import { Logo } from '@/components/ui/Logo';
import { brand } from '@/config/brand';
import { NAV_LINKS } from '@/config/navigation';
import { store } from '@/config/store';
import { buildWhatsAppUrl, enquiryMessage } from '@/utils/whatsapp';

export const Footer = () => (
  <footer className="relative overflow-hidden border-t border-bronze-border/60 bg-[#0f0d0b] pb-28 pt-20 md:pb-12">
    <div
      aria-hidden
      className="pointer-events-none absolute -bottom-[0.18em] left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-brand font-semibold text-[22vw] leading-none text-ivory/[0.03]"
    >
      Veyrane
    </div>
    <div className="container-luxe relative grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-12">
      <div className="col-span-2 md:col-span-1">
        <Logo className="h-14 w-auto" />
        <p className="mt-6 max-w-xs font-display text-xl italic leading-snug text-ivory/80">
          {brand.tagline}
        </p>
      </div>
      <nav aria-label="Footer">
        <h3 className="eyebrow mb-5">Explore</h3>
        <ul className="space-y-3 text-sm text-ivory/70">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a className="transition-colors hover:text-gold" href={l.href}>
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <a className="transition-colors hover:text-gold" href="#gifts">
              Gift Sets
            </a>
          </li>
        </ul>
      </nav>
      <div>
        <h3 className="eyebrow mb-5">Order</h3>
        <ul className="space-y-3 text-sm text-ivory/70">
          <li>Cash on Delivery</li>
          <li>
            <a
              className="inline-flex items-center gap-2 transition-colors hover:text-gold"
              href={buildWhatsAppUrl(enquiryMessage('an order'))}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon width={14} height={14} /> WhatsApp ordering
            </a>
          </li>
          <li>
            <a className="transition-colors hover:text-gold" href="#faqs">
              Delivery & returns
            </a>
          </li>
        </ul>
      </div>
      <div>
        <h3 className="eyebrow mb-5">Follow</h3>
        <ul className="flex gap-3">
          {store.socials.map((s) => (
            <li key={s.id}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-btn"
                aria-label={s.label}
              >
                {s.id === 'instagram' ? <InstagramIcon /> : <FacebookIcon />}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-ivory/60">{store.email}</p>
      </div>
    </div>
    <div className="container-luxe relative mt-16 flex flex-col gap-3 border-t border-bronze-border/50 pt-8 text-[0.72rem] text-taupe/80 md:flex-row md:items-center md:justify-between">
      <p>
        © {new Date().getFullYear()} {brand.name}. All rights reserved.
      </p>
      <p>Fragrance descriptions and prices shown are for presentation and are confirmed with every order.</p>
    </div>
  </footer>
);
