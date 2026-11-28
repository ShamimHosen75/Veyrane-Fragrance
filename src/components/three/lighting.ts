import type { LightingPresetId } from '@/types';

export interface LightingPreset {
  key: string;
  keyIntensity: number;
  rim: string;
  rimIntensity: number;
  fill: string;
  ambient: number;
  envIntensity: number;
}

export const LIGHTING: Record<LightingPresetId, LightingPreset> = {
  noir: {
    key: '#ffe2b8',
    keyIntensity: 2.4,
    rim: '#c6a477',
    rimIntensity: 5,
    fill: '#3a2c20',
    ambient: 0.25,
    envIntensity: 1.1,
  },
  amber: {
    key: '#ffd49a',
    keyIntensity: 2.6,
    rim: '#ffb35c',
    rimIntensity: 5,
    fill: '#4a2c10',
    ambient: 0.3,
    envIntensity: 1.2,
  },
  ruby: {
    key: '#ffd8cc',
    keyIntensity: 2.4,
    rim: '#ff6f86',
    rimIntensity: 4.5,
    fill: '#3d1018',
    ambient: 0.28,
    envIntensity: 1.1,
  },
  oceanic: {
    key: '#e4f0ff',
    keyIntensity: 2.4,
    rim: '#6fb0ff',
    rimIntensity: 4.5,
    fill: '#10263d',
    ambient: 0.28,
    envIntensity: 1.15,
  },
  pearl: {
    key: '#fff8ee',
    keyIntensity: 2.2,
    rim: '#ffe6c2',
    rimIntensity: 3,
    fill: '#e8dccb',
    ambient: 0.65,
    envIntensity: 1.3,
  },
};
