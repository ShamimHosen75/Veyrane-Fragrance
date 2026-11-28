import { useEffect } from 'react';
import { productById } from '@/data/products';
import { useUi } from '@/stores/uiStore';

/** Mirrors the active product's theme into CSS custom properties for DOM transitions. */
export const ThemeSync = () => {
  const id = useUi((s) => s.activeProductId);
  useEffect(() => {
    const { theme } = productById(id);
    const s = document.documentElement.style;
    s.setProperty('--p-bg', theme.backgroundColor);
    s.setProperty('--p-glow', theme.glowColor);
    s.setProperty('--p-text', theme.textColor);
    s.setProperty('--p-accent', theme.accentColor);
  }, [id]);
  return null;
};
