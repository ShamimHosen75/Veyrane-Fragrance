import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Product } from '@/types';
import { ingredientKind, type IngredientKind } from '@/utils/ingredients';

interface Props {
  product: Product;
  /** Returns 0..1 visibility each frame */
  visibility: () => number;
  count?: number;
  radius?: number;
}

const KIND_STYLE: Record<
  IngredientKind,
  { color: string; geo: 'petal' | 'wood' | 'slice' | 'pod' | 'crystal' | 'leaf' | 'drop' | 'seed' }
> = {
  flower: { color: '#b3344c', geo: 'petal' },
  'white-flower': { color: '#f4ede2', geo: 'petal' },
  wood: { color: '#4a2f1f', geo: 'wood' },
  citrus: { color: '#e9a23b', geo: 'slice' },
  vanilla: { color: '#3b2516', geo: 'pod' },
  resin: { color: '#d08a2c', geo: 'crystal' },
  musk: { color: '#efe6da', geo: 'crystal' },
  spice: { color: '#8c2a1a', geo: 'seed' },
  green: { color: '#5b7a4a', geo: 'leaf' },
  marine: { color: '#5a9bd4', geo: 'drop' },
  fruit: { color: '#5a0f1e', geo: 'seed' },
  leather: { color: '#2b1d15', geo: 'wood' },
};

const makeGeometry = (g: (typeof KIND_STYLE)[IngredientKind]['geo']): THREE.BufferGeometry => {
  switch (g) {
    case 'petal': {
      const geo = new THREE.SphereGeometry(0.16, 16, 10);
      geo.scale(1, 0.18, 0.7);
      return geo;
    }
    case 'wood':
      return new THREE.BoxGeometry(0.42, 0.09, 0.12, 1, 1, 1);
    case 'slice': {
      const geo = new THREE.CylinderGeometry(0.15, 0.15, 0.035, 24);
      return geo;
    }
    case 'pod': {
      const geo = new THREE.CapsuleGeometry(0.025, 0.5, 4, 8);
      return geo;
    }
    case 'crystal':
      return new THREE.OctahedronGeometry(0.1, 0);
    case 'leaf': {
      const geo = new THREE.SphereGeometry(0.16, 12, 8);
      geo.scale(0.45, 0.05, 1);
      return geo;
    }
    case 'drop':
      return new THREE.SphereGeometry(0.07, 16, 12);
    case 'seed':
    default:
      return new THREE.IcosahedronGeometry(0.06, 0);
  }
};

/**
 * Stylised 3D ingredients orbiting the bottle in "The Essence" scene.
 * The set is derived from the active product's notes in src/data/products.ts.
 */
export const Ingredients = ({ product, visibility, count = 14, radius = 1.9 }: Props) => {
  const group = useRef<THREE.Group>(null);
  const items = useMemo(() => {
    const notes = [...product.topNotes, ...product.heartNotes, ...product.baseNotes];
    return Array.from({ length: count }, (_, i) => {
      const note = notes[i % notes.length]!;
      const kind = ingredientKind(note.name);
      const style = KIND_STYLE[kind];
      const angle = (i / count) * Math.PI * 2 + (i % 2) * 0.3;
      return {
        key: `${product.id}-${i}`,
        geometry: makeGeometry(style.geo),
        material: new THREE.MeshStandardMaterial({
          color: style.color,
          roughness: style.geo === 'crystal' ? 0.1 : 0.6,
          metalness: style.geo === 'crystal' ? 0.2 : 0,
          transparent: true,
          opacity: 0,
        }),
        angle,
        r: radius * (0.75 + ((i * 37) % 10) / 22),
        y: (((i * 53) % 17) / 17 - 0.5) * 2.4,
        speed: 0.08 + ((i * 13) % 7) / 60,
        spin: new THREE.Vector3(((i * 7) % 5) / 5, ((i * 11) % 5) / 5, ((i * 3) % 5) / 5),
      };
    });
  }, [product, count, radius]);

  useFrame(({ clock }) => {
    const v = visibility();
    const g = group.current;
    if (!g) return;
    g.visible = v > 0.01;
    if (!g.visible) return;
    const t = clock.getElapsedTime();
    g.children.forEach((child, i) => {
      const it = items[i];
      if (!it) return;
      const a = it.angle + t * it.speed;
      const r = it.r * (1.35 - 0.35 * v);
      child.position.set(Math.cos(a) * r, it.y + Math.sin(t * 0.6 + i) * 0.12, Math.sin(a) * r * 0.7 - 0.4);
      child.rotation.set(t * it.spin.x, t * it.spin.y, t * it.spin.z);
      child.scale.setScalar(0.4 + 0.6 * v);
      const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
      mat.opacity = v;
    });
  });

  return (
    <group ref={group}>
      {items.map((it) => (
        <mesh key={it.key} geometry={it.geometry} material={it.material} />
      ))}
    </group>
  );
};
