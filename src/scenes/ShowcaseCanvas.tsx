import { OrbitControls, Sparkles } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { Bottle, type BottleControls } from '@/components/three/Bottle';
import { PART_Y, BOTTLE } from '@/components/three/bottleGeometry';
import { SprayMist } from '@/components/three/SprayMist';
import { StudioEnvironment } from '@/components/three/StudioEnvironment';
import type { DeviceProfile } from '@/hooks/useDeviceProfile';
import type { DragState } from '@/hooks/useDragRotate';
import type { Product } from '@/types';

interface Props {
  product: Product;
  profile: DeviceProfile;
  active: boolean;
  controls: BottleControls;
  sprayTrigger: number;
  switchDirection: 1 | -1;
  /** Fullscreen viewer allows zoom; inline viewer keeps the wheel for page scrolling */
  allowZoom?: boolean;
  autoRotate?: boolean;
  /** Inline mode: rotation driven by horizontal drag on the DOM wrapper (keeps vertical scroll) */
  drag?: DragState;
}

const Turntable = ({ drag, auto, children }: { drag: DragState; auto: boolean; children: ReactNode }) => {
  const ref = useRef<THREE.Group>(null);
  const spin = useRef(0);
  useFrame((_, raw) => {
    const delta = Math.min(raw, 0.05);
    if (!drag.dragging) {
      drag.dragVelocity *= Math.exp(-delta * 3);
      drag.dragRotation += drag.dragVelocity * delta;
      if (auto) spin.current += delta * 0.35;
    }
    if (ref.current)
      ref.current.rotation.y = THREE.MathUtils.damp(
        ref.current.rotation.y,
        drag.dragRotation + spin.current,
        8,
        delta,
      );
  });
  return <group ref={ref}>{children}</group>;
};

const NOZZLE: [number, number, number] = [0.22, BOTTLE.centerOffset + PART_Y.nozzle + 0.02, 0];

/** Interactive 360° product viewer with cap reveal and spray mist. Lazy-loaded. */
const ShowcaseCanvas = ({
  product,
  profile,
  active,
  controls,
  sprayTrigger,
  switchDirection,
  allowZoom = false,
  autoRotate = true,
  drag,
}: Props) => (
  <Canvas
    className="!absolute inset-0"
    style={{ touchAction: allowZoom ? 'none' : 'pan-y' }}
    frameloop={active ? 'always' : 'never'}
    dpr={[1, profile.tier === 'high' ? 1.75 : 1.4]}
    camera={{ fov: 30, position: [0, 0.2, profile.isMobile ? 6.6 : 5.6], near: 0.1, far: 50 }}
    gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    onCreated={({ gl }) => {
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = 1.05;
    }}
  >
    <Suspense fallback={null}>
      <StudioEnvironment preset={product.lightingPreset} quality={profile.tier} shadowY={-1.15} />
      {drag ? (
        <Turntable drag={drag} auto={autoRotate && !profile.reducedMotion}>
          <Bottle
            product={product}
            quality={profile.tier}
            controls={controls}
            switchDirection={switchDirection}
            instant={profile.reducedMotion}
          />
        </Turntable>
      ) : (
        <Bottle
          product={product}
          quality={profile.tier}
          controls={controls}
          switchDirection={switchDirection}
          instant={profile.reducedMotion}
        />
      )}
      <SprayMist
        trigger={sprayTrigger}
        origin={NOZZLE}
        color={product.theme.glowColor}
        count={profile.isMobile ? 240 : 420}
      />
      {!profile.reducedMotion && (
        <Sparkles
          count={profile.isMobile ? 20 : 40}
          scale={[5, 3.5, 2.5]}
          size={2}
          speed={0.2}
          opacity={0.4}
          color={product.theme.accentColor}
        />
      )}
    </Suspense>
    {!drag && (
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={allowZoom}
        minDistance={2.6}
        maxDistance={9}
        minPolarAngle={Math.PI * 0.25}
        maxPolarAngle={Math.PI * 0.72}
        autoRotate={autoRotate && !profile.reducedMotion}
        autoRotateSpeed={0.9}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.7}
      />
    )}
  </Canvas>
);

export default ShowcaseCanvas;
