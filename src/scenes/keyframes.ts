export interface Pose {
  x: number;
  y: number;
  rotY: number;
  camZ: number;
  camY: number;
}

type Frame = [progress: number, pose: Pose];

const smooth = (t: number) => t * t * (3 - 2 * t);

export const DESKTOP_FRAMES: Frame[] = [
  [0.0, { x: 1.45, y: -0.05, rotY: 0.35, camZ: 6.9, camY: 0.1 }],
  [0.08, { x: 1.4, y: -0.05, rotY: 0.2, camZ: 6.9, camY: 0.1 }],
  [0.2, { x: -0.2, y: -0.45, rotY: -0.55, camZ: 3.9, camY: 0.4 }],
  [0.3, { x: -0.6, y: -0.15, rotY: 0.85, camZ: 4.6, camY: 0.1 }],
  [0.4, { x: 0, y: -0.2, rotY: 0, camZ: 7.6, camY: 0 }],
  [0.5, { x: 0, y: -0.2, rotY: 0.1, camZ: 7.6, camY: 0 }],
  [0.58, { x: 1.4, y: -0.05, rotY: 0.25, camZ: 6.7, camY: 0 }],
  [0.78, { x: 1.4, y: -0.05, rotY: 0.25, camZ: 6.7, camY: 0 }],
  [0.86, { x: -1.5, y: -0.05, rotY: -0.3, camZ: 6.6, camY: 0 }],
  [0.95, { x: -1.5, y: -0.05, rotY: -0.3, camZ: 6.6, camY: 0 }],
  [1.0, { x: -1.5, y: 0.5, rotY: -0.6, camZ: 7.2, camY: 0 }],
];

export const MOBILE_FRAMES: Frame[] = [
  [0.0, { x: 0, y: 1.35, rotY: 0.3, camZ: 12.5, camY: 0 }],
  [0.08, { x: 0, y: 1.35, rotY: 0.2, camZ: 12.5, camY: 0 }],
  [0.2, { x: 0, y: 1.0, rotY: -0.55, camZ: 7.2, camY: 0.3 }],
  [0.3, { x: 0, y: 1.1, rotY: 0.85, camZ: 8, camY: 0.1 }],
  [0.4, { x: 0, y: 0.9, rotY: 0, camZ: 11, camY: 0 }],
  [0.5, { x: 0, y: 0.9, rotY: 0.1, camZ: 11, camY: 0 }],
  [0.58, { x: 0, y: 1.3, rotY: 0.25, camZ: 10.5, camY: 0 }],
  [0.78, { x: 0, y: 1.3, rotY: 0.25, camZ: 10.5, camY: 0 }],
  [0.86, { x: 0, y: 1.5, rotY: -0.3, camZ: 12.5, camY: 0 }],
  [1.0, { x: 0, y: 1.8, rotY: -0.6, camZ: 13, camY: 0 }],
];

/** Smoothly interpolates the bottle/camera pose for a scroll progress value. */
export const poseAt = (frames: Frame[], p: number): Pose => {
  const first = frames[0]!;
  if (p <= first[0]) return first[1];
  for (let i = 1; i < frames.length; i++) {
    const [p1, b] = frames[i]!;
    const [p0, a] = frames[i - 1]!;
    if (p <= p1) {
      const t = smooth((p - p0) / (p1 - p0 || 1));
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        rotY: a.rotY + (b.rotY - a.rotY) * t,
        camZ: a.camZ + (b.camZ - a.camZ) * t,
        camY: a.camY + (b.camY - a.camY) * t,
      };
    }
  }
  return frames[frames.length - 1]![1];
};

/** 0..1 bell for a progress window with soft edges. */
export const windowed = (p: number, start: number, end: number, fade = 0.05) => {
  if (p <= start - fade || p >= end + fade) return 0;
  if (p < start) return smooth((p - (start - fade)) / fade);
  if (p > end) return smooth(1 - (p - end) / fade);
  return 1;
};
