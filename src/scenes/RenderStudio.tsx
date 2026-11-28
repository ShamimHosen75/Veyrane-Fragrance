import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import * as THREE from 'three';
import { Bottle } from '@/components/three/Bottle';
import { StudioEnvironment } from '@/components/three/StudioEnvironment';
import { findProduct, products } from '@/data/products';

/**
 * Internal studio used by scripts/render-products.cjs to export product images
 * (transparent PNG → WebP) from the exact same 3D bottle. Open with ?studio=<productId>.
 */
const RenderStudio = ({ id }: { id: string }) => {
  const product = findProduct(id) ?? products[0]!;
  return (
    <div style={{ width: '100vw', height: '100vh', background: 'transparent' }}>
      <Canvas
        dpr={2}
        camera={{ fov: 24, position: [0, 0.15, 6.9] }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        onCreated={({ gl, camera }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
          gl.setClearColor(0x000000, 0);
          camera.lookAt(0, 0, 0);
          setTimeout(() => document.body.setAttribute('data-studio-ready', 'true'), 2500);
        }}
      >
        <Suspense fallback={null}>
          <StudioEnvironment preset={product.lightingPreset} quality="high" shadows={false} />
          <group rotation-y={-0.42}>
            <Bottle product={product} quality="high" instant />
          </group>
        </Suspense>
      </Canvas>
    </div>
  );
};

export default RenderStudio;
