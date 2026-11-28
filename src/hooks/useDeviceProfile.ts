import { useEffect, useState } from 'react';

export type QualityTier = 'high' | 'medium' | 'low';

export interface DeviceProfile {
  reducedMotion: boolean;
  isMobile: boolean;
  isTouch: boolean;
  webgl: boolean;
  tier: QualityTier;
}

export const detectWebGL = (): boolean => {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
};

const computeProfile = (): DeviceProfile => {
  if (typeof window === 'undefined')
    return { reducedMotion: false, isMobile: false, isTouch: false, webgl: false, tier: 'medium' };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 767px)').matches;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const forceLow = new URLSearchParams(window.location.search).has('lowfx');
  let tier: QualityTier = 'high';
  if (isMobile || isTouch || cores <= 4 || memory <= 4) tier = 'medium';
  if (forceLow || cores <= 2 || memory <= 2) tier = 'low';
  return { reducedMotion, isMobile, isTouch, webgl: detectWebGL(), tier };
};

let cached: DeviceProfile | null = null;
export const getDeviceProfile = (): DeviceProfile => (cached ??= computeProfile());

export const useDeviceProfile = (): DeviceProfile => {
  const [profile, setProfile] = useState<DeviceProfile>(getDeviceProfile);
  useEffect(() => {
    const mqs = [
      window.matchMedia('(prefers-reduced-motion: reduce)'),
      window.matchMedia('(max-width: 767px)'),
    ];
    const update = () => {
      cached = computeProfile();
      setProfile(cached);
    };
    mqs.forEach((m) => m.addEventListener('change', update));
    return () => mqs.forEach((m) => m.removeEventListener('change', update));
  }, []);
  return profile;
};
