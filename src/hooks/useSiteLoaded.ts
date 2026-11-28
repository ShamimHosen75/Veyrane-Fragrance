import { useEffect, useState } from 'react';

export const SITE_LOADED_EVENT = 'veyrane:loaded';

export const markSiteLoaded = () => {
  document.documentElement.dataset.loaded = 'true';
  window.dispatchEvent(new Event(SITE_LOADED_EVENT));
};

/** True once the preloader has handed over to the page. */
export const useSiteLoaded = () => {
  const [loaded, setLoaded] = useState(
    () => typeof document !== 'undefined' && document.documentElement.dataset.loaded === 'true',
  );
  useEffect(() => {
    if (loaded) return;
    const on = () => setLoaded(true);
    window.addEventListener(SITE_LOADED_EVENT, on);
    return () => window.removeEventListener(SITE_LOADED_EVENT, on);
  }, [loaded]);
  return loaded;
};
