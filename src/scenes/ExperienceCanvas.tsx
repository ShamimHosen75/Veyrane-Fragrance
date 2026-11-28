import { PerformanceMonitor, Sparkles } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Bottle } from '@/components/three/Bottle';
import { Ingredients } from '@/components/three/Ingredients';
import { StudioEnvironment } from '@/components/three/StudioEnvironment';
import { productById } from '@/data/products';
import type { DeviceProfile } from '@/hooks/useDeviceProfile';
import { useLoading } from '@/stores/loadingStore';
import { useUi } from '@/stores/uiStore';
import { experienceState } from './experienceState';
import { DESKTOP_FRAMES, MOBILE_FRAMES, poseAt, windowed } from './keyframes';

interface Props {
  profile: DeviceProfile;
  active: boolean;
}

const Rig = ({ profile }: { profile: DeviceProfile }) => {
  const activeId = useUi((s) => s.activeProductId);
  const dir = useUi((s) => s.switchDirection);
  const product = productById(activeId);
  const stage = useRef<THREE.Group>(null);
  const turntable = useRef<THREE.Group>(null);
  const { camera, size } = useThree();
  const autoSpin = useRef(0);
  const mobile = size.width < 768;
  const frames = mobile ? MOBILE_FRAMES : DESKTOP_FRAMES;
  const look = useMemo(() => new THREE.Vector3(), []);
  const reduced = profile.reducedMotion;

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const p = experienceState.progress;
    const pose = poseAt(frames, p);
    const g = stage.current;
    const t = turntable.current;
    if (!g || !t) return;
    const lambda = reduced ? 20 : 4;
    g.position.x = THREE.MathUtils.damp(g.position.x, pose.x, lambda, delta);
    const float = reduced ? 0 : Math.sin(clock.elapsedTime * 0.9) * 0.05;
    const baseY: number = g.userData.baseY ?? pose.y;
    g.userData.baseY = THREE.MathUtils.damp(baseY, pose.y, lambda, delta);
    g.position.y = g.userData.baseY + float;

    // inertia drag
    const s = experienceState;
    if (!s.dragging) {
      s.dragVelocity *= Math.exp(-delta * 3);
      s.dragRotation += s.dragVelocity * delta;
    }
    if (!reduced && !s.dragging) autoSpin.current += delta * 0.12;
    const targetRot = pose.rotY + s.dragRotation + autoSpin.current;
    t.rotation.y = THREE.MathUtils.damp(t.rotation.y, targetRot, 6, delta);

    // pointer parallax
    const px = reduced ? 0 : s.pointer.x;
    const py = reduced ? 0 : s.pointer.y;
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, py * 0.12, 3, delta);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, -px * 0.05, 3, delta);

    camera.position.x = THREE.MathUtils.damp(camera.position.x, px * 0.25, 2.5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pose.camY + py * 0.15, lambda, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, pose.camZ, lambda, delta);
    look.set(g.position.x * 0.35, pose.camY * 0.6, 0);
    camera.lookAt(look);
  });

  const essence = () => windowed(experienceState.progress, 0.37, 0.5, 0.05);

  return (
    <>
      <StudioEnvironment preset={product.lightingPreset} quality={profile.tier} shadowY={-1.15} />
      <group ref={stage}>
        <group ref={turntable}>
          <Bottle product={product} quality={profile.tier} switchDirection={dir} instant={reduced} />
        </group>
        {!reduced && <Ingredients product={product} visibility={essence} count={profile.isMobile ? 9 : 14} />}
      </group>
      {!reduced && (
        <Sparkles
          count={profile.isMobile ? 26 : 60}
          scale={[7, 4.5, 3]}
          position={[0, 0, -1]}
          size={2.2}
          speed={0.25}
          opacity={0.55}
          color={product.theme.accentColor}
        />
      )}
    </>
  );
};

/** The pinned, scroll-driven hero/experience scene. Lazy-loaded. */
const ExperienceCanvas = ({ profile, active }: Props) => {
  const complete = useLoading((s) => s.complete);
  const [dpr, setDpr] = useState(profile.tier === 'high' ? 1.75 : 1.4);
  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={active ? 'always' : 'never'}
      dpr={[1, dpr]}
      camera={{ fov: 30, position: [0, 0.1, 6.9], near: 0.1, far: 50 }}
      gl={{ antialias: profile.tier !== 'low', alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        requestAnimationFrame(() => complete('scene'));
      }}
      aria-hidden
    >
      <PerformanceMonitor
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(profile.tier === 'high' ? 1.75 : 1.4)}
      />
      <Suspense fallback={null}>
        <Rig profile={profile} />
      </Suspense>
    </Canvas>
  );
};

export default ExperienceCanvas;
