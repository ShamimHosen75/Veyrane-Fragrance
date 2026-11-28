import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

interface Props {
  /** Increment to trigger a new spray */
  trigger: number;
  origin: [number, number, number];
  color: string;
  count?: number;
}

let sprite: THREE.Texture | null = null;
const getSprite = () => {
  if (sprite) return sprite;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.5)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  sprite = new THREE.CanvasTexture(c);
  return sprite;
};

/** A fine perfume mist that bursts from the nozzle and drifts away. */
export const SprayMist = ({ trigger, origin, color, count = 420 }: Props) => {
  const points = useRef<THREE.Points>(null);
  const state = useRef({ t: 2, active: false });
  const { geometry, velocities, material } = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    const velocities = new Float32Array(count * 3);
    const material = new THREE.PointsMaterial({
      size: 0.06,
      map: getSprite(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color(color),
      opacity: 0,
      sizeAttenuation: true,
    });
    return { geometry, velocities, material };
  }, [count, color]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useEffect(() => {
    if (trigger === 0) return;
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      pos.setXYZ(i, origin[0], origin[1], origin[2]);
      const spread = 0.35;
      velocities[i * 3] = 0.9 + Math.random() * 1.3;
      velocities[i * 3 + 1] = 0.15 + (Math.random() - 0.5) * spread * 1.6;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * spread * 2;
    }
    pos.needsUpdate = true;
    state.current = { t: 0, active: true };
  }, [trigger, geometry, velocities, origin, count]);

  useFrame((_, delta) => {
    const s = state.current;
    if (!s.active || !points.current) return;
    s.t += delta;
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const drag = Math.exp(-delta * 1.6);
    for (let i = 0; i < count; i++) {
      velocities[i * 3]! *= drag;
      velocities[i * 3 + 1] = velocities[i * 3 + 1]! * drag + delta * 0.08;
      velocities[i * 3 + 2]! *= drag;
      arr[i * 3] = arr[i * 3]! + velocities[i * 3]! * delta;
      arr[i * 3 + 1] = arr[i * 3 + 1]! + velocities[i * 3 + 1]! * delta;
      arr[i * 3 + 2] = arr[i * 3 + 2]! + velocities[i * 3 + 2]! * delta;
    }
    pos.needsUpdate = true;
    material.opacity = s.t < 0.15 ? s.t / 0.15 : Math.max(0, 1 - (s.t - 0.15) / 1.8) * 0.9;
    material.size = 0.05 + s.t * 0.05;
    if (s.t > 2.2) s.active = false;
  });

  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} />;
};
