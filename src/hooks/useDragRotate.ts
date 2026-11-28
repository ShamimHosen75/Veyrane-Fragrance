import { useCallback, useRef } from 'react';

export interface DragState {
  dragRotation: number;
  dragVelocity: number;
  dragging: boolean;
}

/**
 * Horizontal drag → Y rotation with inertia. Vertical gestures are left to the browser
 * (pair with `touch-action: pan-y`) so the page never loses native scrolling.
 */
export const useDragRotate = (state: DragState, sensitivity = 0.0085) => {
  const last = useRef<{ x: number; y: number; t: number; locked: 'x' | 'y' | null } | null>(null);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return;
    last.current = { x: e.clientX, y: e.clientY, t: performance.now(), locked: null };
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const l = last.current;
      if (!l) return;
      const dx = e.clientX - l.x;
      const dy = e.clientY - l.y;
      if (!l.locked) {
        if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
        l.locked = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        if (l.locked === 'x') {
          state.dragging = true;
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        }
      }
      if (l.locked !== 'x') return;
      const now = performance.now();
      const dt = Math.max(1, now - l.t) / 1000;
      const dr = dx * sensitivity;
      state.dragRotation += dr;
      state.dragVelocity = dr / dt;
      l.x = e.clientX;
      l.y = e.clientY;
      l.t = now;
    },
    [state, sensitivity],
  );

  const end = useCallback(() => {
    last.current = null;
    state.dragging = false;
    state.dragVelocity = Math.max(-6, Math.min(6, state.dragVelocity));
  }, [state]);

  return { onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end, onPointerLeave: end };
};
