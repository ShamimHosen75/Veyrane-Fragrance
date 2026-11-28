import { create } from 'zustand';

type Task = 'fonts' | 'scene' | 'brand';

interface LoadingState {
  done: Record<Task, boolean>;
  /** 3D failed or is unavailable; site continues with image fallbacks */
  sceneFailed: boolean;
  complete: (task: Task) => void;
  failScene: () => void;
}

export const useLoading = create<LoadingState>()((set) => ({
  done: { fonts: false, scene: false, brand: false },
  sceneFailed: false,
  complete: (task) => set((s) => (s.done[task] ? s : { done: { ...s.done, [task]: true } })),
  failScene: () => set((s) => ({ sceneFailed: true, done: { ...s.done, scene: true } })),
}));

export const loadingProgress = (done: Record<Task, boolean>) => {
  const values = Object.values(done);
  return values.filter(Boolean).length / values.length;
};
