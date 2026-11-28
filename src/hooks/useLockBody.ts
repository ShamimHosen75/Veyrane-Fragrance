import { useEffect } from 'react';

let locks = 0;

/** Prevents background scrolling while an overlay is open (supports nested overlays). */
export const useLockBody = (locked: boolean) => {
  useEffect(() => {
    if (!locked) return;
    locks += 1;
    const html = document.documentElement;
    const scrollbar = window.innerWidth - html.clientWidth;
    html.style.overflow = 'hidden';
    if (scrollbar > 0) html.style.paddingRight = `${scrollbar}px`;
    return () => {
      locks -= 1;
      if (locks === 0) {
        html.style.overflow = '';
        html.style.paddingRight = '';
      }
    };
  }, [locked]);
};
