import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { LightingPresetId } from '@/types';
import type { QualityTier } from '@/hooks/useDeviceProfile';
import { LIGHTING } from './lighting';

interface Props {
  preset: LightingPresetId;
  quality: QualityTier;
  shadows?: boolean;
  shadowY?: number;
}

/**
 * Procedural studio: no external HDRI download. Lightformers bake soft boxes and
 * rim strips into an environment map used for glass and metal reflections.
 * Direct lights cross-fade between product lighting presets.
 */
export const StudioEnvironment = ({ preset, quality, shadows = true, shadowY = -1.12 }: Props) => {
  const key = useRef<THREE.SpotLight>(null);
  const rimL = useRef<THREE.PointLight>(null);
  const rimR = useRef<THREE.PointLight>(null);
  const amb = useRef<THREE.AmbientLight>(null);
  const tmp = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const p = LIGHTING[preset];
    const k = 1 - Math.exp(-delta * 2.2);
    if (key.current) {
      key.current.color.lerp(tmp.set(p.key), k);
      key.current.intensity = THREE.MathUtils.lerp(key.current.intensity, p.keyIntensity * 18, k);
    }
    for (const l of [rimL.current, rimR.current]) {
      if (!l) continue;
      l.color.lerp(tmp.set(p.rim), k);
      l.intensity = THREE.MathUtils.lerp(l.intensity, p.rimIntensity, k);
    }
    if (amb.current) {
      amb.current.color.lerp(tmp.set(p.fill), k);
      amb.current.intensity = THREE.MathUtils.lerp(amb.current.intensity, p.ambient * 2, k);
    }
  });

  return (
    <>
      <ambientLight ref={amb} intensity={0.5} />
      <spotLight ref={key} position={[2.5, 4.5, 4]} angle={0.45} penumbra={1} intensity={40} decay={2} />
      <pointLight ref={rimL} position={[-2.6, 0.8, -1.6]} intensity={5} distance={9} />
      <pointLight ref={rimR} position={[2.6, -0.4, -1.8]} intensity={5} distance={9} />
      <Environment resolution={quality === 'low' ? 64 : 256} frames={1}>
        <color attach="background" args={['#0b0908']} />
        {/* overhead softbox */}
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#fff3e0"
          position={[0, 5, 0]}
          rotation-x={Math.PI / 2}
          scale={[6, 3, 1]}
        />
        {/* tall strip lights for long glass highlights */}
        <Lightformer
          form="rect"
          intensity={4}
          color="#ffe8c8"
          position={[-4, 1, 1]}
          rotation-y={Math.PI / 2}
          scale={[0.6, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3}
          color="#ffe2b8"
          position={[4, 1, 1]}
          rotation-y={-Math.PI / 2}
          scale={[0.6, 6, 1]}
        />
        {/* warm back glow */}
        <Lightformer form="ring" intensity={2} color="#c6a477" position={[0, 0.5, -5]} scale={3} />
        {/* narrow off-axis strips: crisp vertical highlights on the flat glass faces */}
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#fff4e2"
          position={[-2.2, 0.5, 5]}
          scale={[0.35, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#f5eee5"
          position={[2.8, 0.5, 5]}
          scale={[0.18, 5, 1]}
        />
      </Environment>
      {shadows && quality !== 'low' && (
        <ContactShadows
          position={[0, shadowY, 0]}
          opacity={0.55}
          scale={5}
          blur={2.6}
          far={2}
          resolution={quality === 'high' ? 512 : 256}
          color="#000000"
          frames={quality === 'high' ? Infinity : 1}
        />
      )}
    </>
  );
};
