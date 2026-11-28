import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Product } from '@/types';
import type { QualityTier } from '@/hooks/useDeviceProfile';
import { BOTTLE, getBottleGeometries, PART_Y } from './bottleGeometry';
import { getLabelTexture } from './labelTexture';

export interface BottleControls {
  /** 0 = closed, 1 = cap lifted and turned (exploded reveal) */
  capLift: number;
}

interface BottleProps {
  product: Product;
  quality: QualityTier;
  /** Direction of the switch spin when the product changes */
  switchDirection?: 1 | -1;
  /** Live, mutable controls read every frame (no re-render needed) */
  controls?: BottleControls;
  /** Disable the product-switch spin (e.g. reduced motion) */
  instant?: boolean;
}

const SWITCH_DURATION = 1.7;
/** Sine in-out: a gentle start and finish without the sharp mid-turn rush of a cubic. */
const ease = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

/**
 * The Veyrane flacon: transmissive glass body, tinted liquid, printed label,
 * polished collar and ribbed metal cap. Product changes animate as a spin
 * with colour cross-fade; the label is swapped while it faces away from camera.
 */
export const Bottle = ({ product, quality, switchDirection = 1, controls, instant }: BottleProps) => {
  const geos = useMemo(() => getBottleGeometries(quality), [quality]);
  const spinRef = useRef<THREE.Group>(null);
  const capRef = useRef<THREE.Group>(null);

  const materials = useMemo(() => {
    const { theme } = product;
    // Clear glass rendered as a reflective transparent shell (no transmission pass):
    // composites correctly over the transparent canvas and the DOM backdrop, and is far cheaper.
    const glass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      transparent: true,
      opacity: quality === 'low' ? 0.26 : 0.2,
      roughness: 0.03,
      metalness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2.4,
      specularIntensity: 1,
      depthWrite: false,
    });
    const liquid = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(theme.bottleColor),
      roughness: 0.12,
      metalness: 0,
      clearcoat: 0.6,
      sheen: 0.4,
      sheenColor: new THREE.Color(theme.glowColor),
      emissive: new THREE.Color(theme.liquidDeep),
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.94,
      envMapIntensity: 0.9,
    });
    const metal = new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme.metalColor),
      metalness: 1,
      roughness: 0.22,
      envMapIntensity: 1.6,
    });
    const capMetal = new THREE.MeshStandardMaterial({
      color: new THREE.Color(theme.metalColor),
      metalness: 1,
      roughness: 0.3,
      envMapIntensity: 1.5,
    });
    const label = new THREE.MeshStandardMaterial({
      map: getLabelTexture(product),
      roughness: 0.45,
      metalness: 0.15,
      transparent: false,
    });
    return { glass, liquid, metal, capMetal, label };
    // materials are created once; colours are animated in the frame loop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quality]);

  useEffect(
    () => () => {
      Object.values(materials).forEach((m) => m.dispose());
    },
    [materials],
  );

  // Switch animation state
  const sw = useRef({ t: 1, from: 0, dir: 1 as 1 | -1, dip: 0, labelSwapped: true, target: product });
  useEffect(() => {
    const s = sw.current;
    if (s.target.id === product.id) return;
    s.target = product;
    if (instant) {
      s.t = 1;
      materials.label.map = getLabelTexture(product);
      materials.label.needsUpdate = true;
      return;
    }
    // Start from the current angle so a switch that interrupts another never snaps.
    const TAU = Math.PI * 2;
    const current = spinRef.current?.rotation.y ?? 0;
    const norm = ((current % TAU) + TAU) % TAU;
    s.from = switchDirection === 1 ? norm : norm === 0 ? 0 : norm - TAU;
    s.t = 0;
    s.dir = switchDirection;
    s.labelSwapped = false;
  }, [product, switchDirection, instant, materials]);

  const tmp = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const s = sw.current;
    const theme = s.target.theme;
    const k = instant ? 1 : 1 - Math.exp(-delta * 3);

    // colour cross-fades
    materials.liquid.color.lerp(tmp.set(theme.bottleColor), k);
    materials.liquid.emissive.lerp(tmp.set(theme.liquidDeep), k);
    materials.liquid.sheenColor.lerp(tmp.set(theme.glowColor), k);
    materials.metal.color.lerp(tmp.set(theme.metalColor), k);
    materials.capMetal.color.lerp(tmp.set(theme.metalColor), k);

    // spin
    if (s.t < 1) {
      s.t = Math.min(1, s.t + delta / SWITCH_DURATION);
      if (!s.labelSwapped && s.t >= 0.5) {
        materials.label.map = getLabelTexture(s.target);
        materials.label.needsUpdate = true;
        s.labelSwapped = true;
      }
    }
    if (spinRef.current) {
      const e = ease(s.t);
      const end = Math.PI * 2 * s.dir;
      spinRef.current.rotation.y = s.t < 1 ? s.from + (end - s.from) * e : 0;
      s.dip = THREE.MathUtils.damp(s.dip, s.t < 1 ? Math.sin(s.t * Math.PI) : 0, 6, delta);
      spinRef.current.position.y = -s.dip * 0.12;
      spinRef.current.scale.setScalar(1 - s.dip * 0.08);
    }

    // cap reveal
    if (capRef.current) {
      const lift = controls?.capLift ?? 0;
      const cur = capRef.current.userData.lift ?? 0;
      const next = THREE.MathUtils.damp(cur, lift, 5, delta);
      capRef.current.userData.lift = next;
      capRef.current.position.y = PART_Y.cap + BOTTLE.centerOffset + next * 0.55;
      capRef.current.rotation.y = next * Math.PI * 0.75;
      capRef.current.rotation.z = next * 0.12;
    }
  });

  const y = BOTTLE.centerOffset;
  return (
    <group ref={spinRef}>
      <mesh geometry={geos.liquid} material={materials.liquid} position={[0, y, 0]} renderOrder={1} />
      <mesh
        geometry={geos.glass}
        material={materials.glass}
        position={[0, y, 0]}
        renderOrder={2}
        castShadow
      />
      <mesh
        geometry={geos.label}
        material={materials.label}
        position={[0, y + PART_Y.label, PART_Y.labelZ]}
        renderOrder={3}
      />
      <mesh geometry={geos.neck} material={materials.glass} position={[0, y + PART_Y.neck, 0]} />
      <mesh geometry={geos.collar} material={materials.metal} position={[0, y + PART_Y.collar, 0]} />
      <group ref={capRef} position={[0, y + PART_Y.cap, 0]}>
        <mesh geometry={geos.cap} material={materials.capMetal} castShadow />
        <mesh
          geometry={geos.capTop}
          material={materials.metal}
          rotation-x={-Math.PI / 2}
          position-y={BOTTLE.capHeight / 2 + 0.001}
        />
      </group>
    </group>
  );
};
