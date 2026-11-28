import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { brand } from '@/config/brand';
import { getDeviceProfile } from '@/hooks/useDeviceProfile';
import { markSiteLoaded } from '@/hooks/useSiteLoaded';
import { loadingProgress, useLoading } from '@/stores/loadingStore';

const MAX_WAIT_MS = 6500;

/**
 * Cinematic preloader driven by real loading milestones (fonts, brand emblem, first 3D frame).
 * Never blocks: it gives up after MAX_WAIT_MS and the page works without 3D.
 */
export const Preloader = () => {
  const done = useLoading((s) => s.done);
  const complete = useLoading((s) => s.complete);
  const progress = loadingProgress(done);
  const [visible, setVisible] = useState(true);
  const [timedOut, setTimedOut] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  const reduced = getDeviceProfile().reducedMotion;

  // milestones
  useEffect(() => {
    document.fonts?.ready.then(() => complete('fonts')).catch(() => complete('fonts'));
    const img = new Image();
    img.onload = img.onerror = () => complete('brand');
    img.src = brand.logo.emblem;
    const t = setTimeout(() => setTimedOut(true), MAX_WAIT_MS);
    return () => clearTimeout(t);
  }, [complete]);

  // entrance
  useEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from('.pl-emblem', {
        opacity: 0,
        scale: 0.86,
        filter: 'blur(14px)',
        duration: 1.4,
        ease: 'expo.out',
      });
      gsap.from('.pl-glow', { opacity: 0, scale: 0.4, duration: 1.8, ease: 'expo.out' });
      gsap.from('.pl-letter', {
        yPercent: 110,
        opacity: 0,
        stagger: 0.06,
        duration: 1.1,
        ease: 'expo.out',
        delay: 0.25,
      });
      gsap.from('.pl-line', { scaleX: 0, duration: 1.2, ease: 'expo.inOut', delay: 0.4 });
      gsap.to('.pl-dust', {
        y: -40,
        opacity: 0,
        duration: 3.5,
        stagger: { each: 0.15, repeat: -1 },
        ease: 'sine.out',
      });
    }, el);
    return () => ctx.revert();
  }, [reduced]);

  useEffect(() => {
    if (bar.current)
      gsap.to(bar.current, { scaleX: Math.max(0.08, progress), duration: 0.6, ease: 'power2.out' });
  }, [progress]);

  // exit
  useEffect(() => {
    if (leaving.current || !(progress >= 1 || timedOut)) return;
    leaving.current = true;
    const el = root.current;
    if (!el || reduced) {
      markSiteLoaded();
      setVisible(false);
      return;
    }
    const tl = gsap.timeline({ onComplete: () => setVisible(false) });
    tl.call(markSiteLoaded, [], 0.55);
    tl.to('.pl-content', { opacity: 0, y: -24, duration: 0.7, ease: 'power3.in' }, 0.15).to(
      el,
      { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' },
      0.45,
    );
    return () => {
      tl.kill();
    };
  }, [progress, timedOut, reduced]);

  if (!visible) return null;
  const letters = [...'VEYRANE'];
  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian"
      style={{ clipPath: 'inset(0 0 0% 0)' }}
      role="status"
      aria-live="polite"
      aria-label={`Loading Veyrane, ${Math.round(progress * 100)} percent`}
      data-testid="preloader"
    >
      <div className="pl-glow pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(198,164,119,0.28)_0%,rgba(198,164,119,0.06)_40%,transparent_70%)]" />
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={i}
          className="pl-dust absolute h-[3px] w-[3px] rounded-full bg-gold/70"
          style={{ left: `${30 + ((i * 37) % 40)}%`, top: `${40 + ((i * 23) % 30)}%` }}
          aria-hidden
        />
      ))}
      <div className="pl-content relative flex flex-col items-center">
        <img
          src={brand.logo.emblem}
          alt=""
          width={177}
          height={256}
          className="pl-emblem h-28 w-auto drop-shadow-[0_0_40px_rgba(198,164,119,0.35)] md:h-36"
        />
        <div
          className="mt-8 flex overflow-hidden font-brand text-3xl font-semibold tracking-[0.42em] text-ivory md:text-4xl"
          aria-hidden
        >
          {letters.map((l, i) => (
            <span key={i} className="pl-letter inline-block">
              {l}
            </span>
          ))}
        </div>
        <div className="pl-line mt-4 h-px w-40 bg-gradient-to-r from-transparent via-champagne to-transparent" />
        <p className="mt-4 text-[0.62rem] uppercase tracking-luxe text-taupe">The Art of Scent</p>
        <div className="mt-10 h-px w-48 overflow-hidden bg-bronze-border/60">
          <div ref={bar} className="h-full origin-left scale-x-[0.08] bg-gold" />
        </div>
      </div>
    </div>
  );
};
