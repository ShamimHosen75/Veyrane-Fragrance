import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, type RefObject } from 'react';
import { getDeviceProfile } from '@/hooks/useDeviceProfile';

gsap.registerPlugin(ScrollTrigger);

/**
 * Reveals every `[data-reveal]` element inside `scope` as it enters the viewport.
 * Uses ScrollTrigger.batch for a single observer; skipped for reduced motion.
 */
export const useReveal = (scope: RefObject<HTMLElement>) => {
  useLayoutEffect(() => {
    const el = scope.current;
    if (!el || getDeviceProfile().reducedMotion) return;
    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      if (!targets.length) return;
      gsap.set(targets, { opacity: 0, y: 36 });
      ScrollTrigger.batch(targets, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 1.1,
            stagger: 0.09,
            ease: 'expo.out',
            overwrite: true,
          }),
      });
    }, el);
    return () => ctx.revert();
  }, [scope]);
};
