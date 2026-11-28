/**
 * Mutable, non-React state shared between DOM scroll timelines and the R3F render loop.
 * Writing here never triggers React renders, which keeps scroll-driven 3D at 60fps.
 */
export const experienceState = {
  /** 0 → 1 progress through the pinned scroll experience */
  progress: 0,
  /** Normalised pointer position, -1 → 1 */
  pointer: { x: 0, y: 0 },
  /** User drag rotation (radians) accumulated on the Y axis, with inertia */
  dragRotation: 0,
  dragVelocity: 0,
  dragging: false,
};

/** Scene boundaries in experience progress (0..1). Keep in sync with the DOM timeline. */
export const SCENES = [
  { id: 'arrival', label: 'The Arrival', start: 0, end: 0.14 },
  { id: 'craft', label: 'The Craftsmanship', start: 0.14, end: 0.34 },
  { id: 'essence', label: 'The Essence', start: 0.34, end: 0.52 },
  { id: 'collection', label: 'The Collection', start: 0.52, end: 0.8 },
  { id: 'desire', label: 'The Desire', start: 0.8, end: 0.96 },
  { id: 'experience', label: 'The Experience', start: 0.96, end: 1 },
] as const;

export type SceneId = (typeof SCENES)[number]['id'];

export const COLLECTION_SCENE = SCENES[3];
