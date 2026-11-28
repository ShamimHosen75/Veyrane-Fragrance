import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { useRef } from 'react';
import { useReveal } from '@/components/animations/useReveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { store } from '@/config/store';
import { productById } from '@/data/products';
import { reviews } from '@/data/reviews';

/** Section 11 — editorial testimonials. Sample content is visibly labelled until real reviews are approved. */
export const ReviewsSection = () => {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  useReveal(ref);
  if (!store.showReviews || reviews.length === 0) return null;

  const scrollBy = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.85, 520), behavior: 'smooth' });
  };

  return (
    <section
      ref={ref}
      id="reviews"
      aria-labelledby="reviews-title"
      className="relative overflow-hidden bg-ivory py-24 text-obsidian md:py-36"
    >
      <div className="container-luxe">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            id="reviews-title"
            eyebrow="Customer Reviews"
            title={
              <>
                Words left <em className="editorial">behind</em>
              </>
            }
          />
          <div data-reveal className="flex items-center gap-3">
            <button
              type="button"
              className="icon-btn border-obsidian/20 text-obsidian hover:border-obsidian hover:text-obsidian"
              onClick={() => scrollBy(-1)}
              aria-label="Previous reviews"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="icon-btn border-obsidian/20 text-obsidian hover:border-obsidian hover:text-obsidian"
              onClick={() => scrollBy(1)}
              aria-label="Next reviews"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        {store.reviewsAreSamples && (
          <p
            data-reveal
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-burgundy/30 bg-burgundy/5 px-4 py-1.5 text-[0.68rem] font-semibold uppercase tracking-wide2 text-burgundy"
            data-testid="sample-reviews-label"
          >
            Sample reviews · demonstration content, not real customers
          </p>
        )}
        <ul
          ref={track}
          className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:-mx-14 lg:scroll-px-14 lg:px-14"
          aria-label="Reviews"
        >
          {reviews.map((r) => {
            const p = productById(r.productId);
            return (
              <li
                key={r.id}
                data-reveal
                className="w-[85%] shrink-0 snap-start border-t border-obsidian/15 pt-8 sm:w-[46%] lg:w-[31%]"
              >
                <figure>
                  <div
                    className="flex gap-1 text-champagne"
                    aria-label={`${r.rating} out of 5 stars`}
                    role="img"
                  >
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} size={14} fill={i < r.rating ? 'currentColor' : 'none'} aria-hidden />
                    ))}
                  </div>
                  <blockquote className="mt-6 font-display text-2xl leading-snug md:text-[1.7rem]">
                    “{r.content}”
                  </blockquote>
                  <figcaption className="mt-8 flex items-center justify-between gap-4 text-sm">
                    <span>
                      <span className="block font-semibold">{r.name}</span>
                      {r.location && <span className="text-obsidian/55">{r.location}</span>}
                    </span>
                    <span className="flex items-center gap-2 text-[0.68rem] uppercase tracking-wide2 text-obsidian/60">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: p.theme.bottleColor }}
                        aria-hidden
                      />
                      {p.name}
                    </span>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
