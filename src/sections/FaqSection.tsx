import { Plus } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useReveal } from '@/components/animations/useReveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { faqs } from '@/data/faqs';
import { inertProps } from '@/utils/inert';

export const FaqSection = () => {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const [open, setOpen] = useState<string | null>(faqs[0]?.id ?? null);
  const uid = useId();
  return (
    <section
      ref={ref}
      id="faqs"
      aria-labelledby="faqs-title"
      className="relative bg-[#110f0d] py-24 md:py-36"
    >
      <div className="container-luxe grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHeading
          id="faqs-title"
          eyebrow="Questions"
          title={
            <>
              Frequently <em className="editorial gold-text">asked</em>
            </>
          }
          intro="Everything about ordering, Cash on Delivery and choosing your signature."
          className="lg:sticky lg:top-32 lg:self-start"
        />
        <div data-reveal className="border-t border-bronze-border/70">
          {faqs.map((f) => {
            const isOpen = open === f.id;
            const panelId = `${uid}-${f.id}`;
            return (
              <div key={f.id} className="border-b border-bronze-border/70">
                <h3>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-6 py-6 text-left font-display text-xl transition-colors hover:text-gold md:text-2xl"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : f.id)}
                  >
                    {f.question}
                    <Plus
                      size={18}
                      className={`shrink-0 text-champagne transition-transform duration-500 ease-luxe ${isOpen ? 'rotate-45' : ''}`}
                      aria-hidden
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-label={f.question}
                  className="grid transition-[grid-template-rows,opacity] duration-500 ease-luxe"
                  style={{ gridTemplateRows: isOpen ? '1fr' : '0fr', opacity: isOpen ? 1 : 0 }}
                  {...inertProps(!isOpen)}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-2xl pb-6 leading-relaxed text-taupe">
                      {f.answer.replace('[CONFIRM] ', '')}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
