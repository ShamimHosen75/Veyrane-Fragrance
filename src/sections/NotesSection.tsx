import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState } from 'react';
import { useReveal } from '@/components/animations/useReveal';
import { NoteGlyph } from '@/components/product/NoteGlyph';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { noteLayers, type NoteLayer } from '@/data/fragranceNotes';
import { products } from '@/data/products';
import { useActiveProduct } from '@/hooks/useActiveProduct';
import { track } from '@/lib/analytics';
import { useUi } from '@/stores/uiStore';
import { ingredientKind } from '@/utils/ingredients';

const TIERS: { id: NoteLayer; points: string; labelY: number }[] = [
  { id: 'top', points: '200,24 262,128 138,128', labelY: 96 },
  { id: 'heart', points: '134,136 266,136 322,232 78,232', labelY: 192 },
  { id: 'base', points: '74,240 326,240 384,340 16,340', labelY: 298 },
];

export const NotesSection = () => {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const [layer, setLayer] = useState<NoteLayer>('top');
  const { product } = useActiveProduct();
  const setActive = useUi((s) => s.setActiveProduct);
  const notes =
    layer === 'top' ? product.topNotes : layer === 'heart' ? product.heartNotes : product.baseNotes;
  const meta = noteLayers.find((l) => l.id === layer)!;
  const accent = product.theme.accentColor === '#8C6B3F' ? '#E4C8A0' : product.theme.accentColor;

  return (
    <section
      ref={ref}
      id="notes"
      aria-labelledby="notes-title"
      className="relative overflow-hidden bg-[#110f0d] py-24 md:py-36"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-10 h-[560px] w-[560px] rounded-full opacity-40 blur-3xl transition-[background] duration-1000"
        style={{ background: `radial-gradient(circle, ${product.theme.glowColor}, transparent 65%)` }}
      />
      <div className="container-luxe relative">
        <SectionHeading
          id="notes-title"
          eyebrow="Fragrance Notes"
          title={
            <>
              The Architecture of <em className="editorial gold-text">a Scent</em>
            </>
          }
          intro="Every Veyrane fragrance unfolds in three movements. Choose a fragrance, then explore each layer of its pyramid."
        />

        <div data-reveal className="mt-10 flex flex-wrap gap-2" role="radiogroup" aria-label="Fragrance">
          {products.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={p.id === product.id}
              onClick={() => {
                setActive(p.id);
                track('switch_product', { item_id: p.id, source: 'notes' });
              }}
              className={`chip transition-colors duration-300 ${p.id === product.id ? 'border-champagne bg-champagne/15 text-gold' : 'hover:border-champagne/50'}`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: p.theme.bottleColor, boxShadow: `0 0 0 1px ${p.theme.metalColor}` }}
                aria-hidden
              />
              {p.shortName}
            </button>
          ))}
        </div>

        <div className="mt-14 grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
          {/* Pyramid */}
          <div data-reveal className="mx-auto w-full max-w-[460px]">
            <svg viewBox="0 0 400 360" className="w-full" role="group" aria-label="Fragrance pyramid">
              <defs>
                <linearGradient id="tierActive" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#e4c8a0" stopOpacity="0.32" />
                  <stop offset="1" stopColor="#c6a477" stopOpacity="0.08" />
                </linearGradient>
              </defs>
              {TIERS.map((t) => {
                const active = t.id === layer;
                const m = noteLayers.find((l) => l.id === t.id)!;
                return (
                  <g
                    key={t.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={active}
                    aria-label={`${m.title}: ${m.timing}`}
                    className="cursor-pointer outline-none [&:focus-visible>polygon]:stroke-gold"
                    onClick={() => setLayer(t.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setLayer(t.id);
                      }
                    }}
                    data-testid={`tier-${t.id}`}
                  >
                    <polygon
                      points={t.points}
                      fill={active ? 'url(#tierActive)' : 'rgba(255,255,255,0.015)'}
                      stroke={active ? '#e4c8a0' : '#3e352b'}
                      strokeWidth={active ? 1.4 : 1}
                      className="transition-all duration-500"
                    />
                    <text
                      x="200"
                      y={t.labelY}
                      textAnchor="middle"
                      className="fill-ivory font-display text-[22px]"
                      style={{ opacity: active ? 1 : 0.55 }}
                    >
                      {m.title.replace(' Notes', '')}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="mt-6 flex justify-center gap-2" role="tablist" aria-label="Note layer">
              {noteLayers.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  role="tab"
                  aria-selected={l.id === layer}
                  onClick={() => setLayer(l.id)}
                  className={`rounded-full px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-wide2 transition-colors ${l.id === layer ? 'bg-champagne text-obsidian' : 'text-ivory/70 hover:text-gold'}`}
                >
                  {l.title}
                </button>
              ))}
            </div>
          </div>

          {/* Layer detail */}
          <div className="min-h-[380px]" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${product.id}-${layer}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="eyebrow" style={{ color: accent }}>
                  {product.name} · {meta.timing}
                </p>
                <h3 className="mt-3 font-display text-4xl font-semibold md:text-5xl">{meta.title}</h3>
                <p className="body-lg mt-4 max-w-md">{meta.description}</p>
                <ul className="mt-10 grid gap-5 sm:grid-cols-2">
                  {notes.map((n, i) => (
                    <motion.li
                      key={n.name}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      className="group flex gap-4 border-t border-bronze-border/70 pt-5"
                    >
                      <span
                        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-bronze-border/80"
                        style={{ color: accent }}
                      >
                        <NoteGlyph
                          kind={ingredientKind(n.name)}
                          className="h-10 w-10 motion-safe:animate-[float-slow_5s_ease-in-out_infinite]"
                        />
                      </span>
                      <span>
                        <span className="block font-display text-2xl">{n.name}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-taupe">{n.description}</span>
                      </span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
