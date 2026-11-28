import { Copy, Mail, MapPin, Phone } from 'lucide-react';
import { useRef, useState } from 'react';
import { useReveal } from '@/components/animations/useReveal';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '@/components/ui/Icons';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { store, isPlaceholderWhatsApp } from '@/config/store';
import { track } from '@/lib/analytics';
import { buildWhatsAppUrl, copyToClipboard, enquiryMessage } from '@/utils/whatsapp';

const TOPICS = ['Choosing a fragrance', 'Placing an order', 'Gift sets', 'Delivery'];

/** Section 14 — Contact & ordering. All business details come from src/config/store.ts. */
export const ContactSection = () => {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const [topic, setTopic] = useState(TOPICS[0]!);
  const [copied, setCopied] = useState(false);
  const message = enquiryMessage(topic.toLowerCase());

  return (
    <section
      ref={ref}
      id="contact"
      aria-labelledby="contact-title"
      className="relative overflow-hidden bg-obsidian py-24 md:py-36"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-champagne/40 to-transparent"
      />
      <div className="container-luxe grid gap-14 lg:grid-cols-2">
        <div>
          <SectionHeading
            id="contact-title"
            eyebrow="Contact & Order"
            title={
              <>
                Speak to us <em className="editorial gold-text">directly</em>
              </>
            }
            intro="Need help finding your signature, or ready to order? Our team answers on WhatsApp."
          />
          <ol data-reveal className="mt-10 space-y-4">
            {store.orderInstructions.map((step, i) => (
              <li key={i} className="flex gap-4 text-sm leading-relaxed text-ivory/80">
                <span className="tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-champagne/50 text-[0.7rem] text-champagne">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div data-reveal className="border border-bronze-border/70 bg-[#171411] p-6 md:p-10">
          <p className="field-label">What can we help with?</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Message topic">
            {TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={t === topic}
                onClick={() => setTopic(t)}
                className={`chip transition-colors ${t === topic ? 'border-champagne bg-champagne/15 text-gold' : 'hover:border-champagne/50'}`}
              >
                {t}
              </button>
            ))}
          </div>
          <p className="mt-6 rounded-[3px] border border-bronze-border/60 bg-obsidian/50 p-4 font-display text-lg italic text-ivory/80">
            “{message}”
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <a
              href={buildWhatsAppUrl(message)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold"
              onClick={() => track('whatsapp_order_click', { source: 'contact' })}
            >
              <WhatsAppIcon /> Chat on WhatsApp
            </a>
            <button
              type="button"
              className="btn-outline"
              onClick={async () => {
                setCopied(await copyToClipboard(store.businessPhone));
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              <Copy size={15} aria-hidden />{' '}
              <span aria-live="polite">{copied ? 'Number copied' : 'Copy number'}</span>
            </button>
          </div>

          <dl className="mt-10 grid gap-6 border-t border-bronze-border/60 pt-8 text-sm sm:grid-cols-2">
            <div className="flex gap-3">
              <WhatsAppIcon className="mt-0.5 shrink-0 text-whatsapp" />
              <div>
                <dt className="field-label mb-1">WhatsApp</dt>
                <dd className="tabular">+{store.whatsappNumber}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Phone size={17} className="mt-0.5 shrink-0 text-champagne" aria-hidden />
              <div>
                <dt className="field-label mb-1">Phone</dt>
                <dd className="tabular">
                  <a href={`tel:${store.businessPhone.replace(/[^\d+]/g, '')}`} className="hover:text-gold">
                    {store.businessPhone}
                  </a>
                </dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Mail size={17} className="mt-0.5 shrink-0 text-champagne" aria-hidden />
              <div>
                <dt className="field-label mb-1">Email</dt>
                <dd>
                  <a href={`mailto:${store.email}`} className="hover:text-gold">
                    {store.email}
                  </a>
                </dd>
              </div>
            </div>
            <div className="flex gap-3">
              <MapPin size={17} className="mt-0.5 shrink-0 text-champagne" aria-hidden />
              <div>
                <dt className="field-label mb-1">Address</dt>
                <dd className="text-ivory/80">{store.address ?? 'Online store · Nationwide delivery'}</dd>
              </div>
            </div>
          </dl>
          <div className="mt-8 flex items-center gap-3">
            {store.socials.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="icon-btn"
                aria-label={s.label}
              >
                {s.id === 'instagram' ? <InstagramIcon /> : <FacebookIcon />}
              </a>
            ))}
          </div>
          {!store.contactDetailsVerified && (
            <p
              className="mt-6 text-[0.72rem] leading-relaxed text-taupe/80"
              data-testid="placeholder-contact-note"
            >
              {isPlaceholderWhatsApp() ? 'Placeholder contact details — ' : ''}set real business details in{' '}
              <code className="text-gold/80">src/config/store.ts</code> before launch.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
