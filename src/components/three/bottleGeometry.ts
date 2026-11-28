import * as THREE from 'three';

/**
 * Original procedural Veyrane flacon.
 * Silhouette: a softly squared body whose shoulders flare into the "V wings" of the Veyrane emblem,
 * a short glass neck, a polished collar and a finely ribbed cap.
 * All dimensions are in scene units; total height ≈ 2.0.
 */
export const BOTTLE = {
  bodyHalfWidth: 0.56,
  bodyHeight: 1.5,
  depth: 0.42,
  bevelThickness: 0.07,
  bevelSize: 0.05,
  neckRadius: 0.15,
  neckHeight: 0.09,
  collarRadius: 0.2,
  collarHeight: 0.1,
  capRadius: 0.215,
  capHeight: 0.36,
  /** Vertical offset applied so the bottle is centred around y = 0 */
  centerOffset: -1.0,
} as const;

const bodyShape = () => {
  const w = BOTTLE.bodyHalfWidth;
  const h = BOTTLE.bodyHeight;
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(w - 0.14, 0);
  s.quadraticCurveTo(w, 0, w, 0.14);
  s.lineTo(w, h - 0.42);
  // flared V-wing shoulder
  s.bezierCurveTo(w, h - 0.18, w + 0.08, h - 0.1, w + 0.16, h - 0.02);
  s.bezierCurveTo(w + 0.02, h - 0.02, 0.3, h - 0.02, 0.17, h + 0.02);
  s.lineTo(-0.17, h + 0.02);
  s.bezierCurveTo(-0.3, h - 0.02, -w - 0.02, h - 0.02, -w - 0.16, h - 0.02);
  s.bezierCurveTo(-w - 0.08, h - 0.1, -w, h - 0.18, -w, h - 0.42);
  s.lineTo(-w, 0.14);
  s.quadraticCurveTo(-w, 0, -w + 0.14, 0);
  s.lineTo(0, 0);
  return s;
};

const liquidShape = (fill: number) => {
  const w = BOTTLE.bodyHalfWidth - 0.075;
  const top = Math.min(fill, BOTTLE.bodyHeight - 0.36);
  const s = new THREE.Shape();
  s.moveTo(0, 0.07);
  s.lineTo(w - 0.1, 0.07);
  s.quadraticCurveTo(w, 0.07, w, 0.17);
  s.lineTo(w, top);
  s.lineTo(-w, top);
  s.lineTo(-w, 0.17);
  s.quadraticCurveTo(-w, 0.07, -w + 0.1, 0.07);
  s.lineTo(0, 0.07);
  return s;
};

/** Cylinder with fine vertical ribs, like a knurled metal cap. */
const ribbedCylinder = (radius: number, height: number, ribs: number, depth: number) => {
  const geo = new THREE.CylinderGeometry(radius, radius, height, ribs * 4, 1, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const r = Math.hypot(v.x, v.z);
    if (r < radius * 0.5) continue; // cap centres
    const a = Math.atan2(v.z, v.x);
    const rib = 0.5 + 0.5 * Math.cos(a * ribs);
    const nr = radius - depth + depth * rib;
    v.x = Math.cos(a) * nr;
    v.z = Math.sin(a) * nr;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
};

export interface BottleGeometries {
  glass: THREE.ExtrudeGeometry;
  liquid: THREE.ExtrudeGeometry;
  neck: THREE.CylinderGeometry;
  collar: THREE.CylinderGeometry;
  cap: THREE.CylinderGeometry;
  capTop: THREE.CircleGeometry;
  label: THREE.PlaneGeometry;
}

let cache: BottleGeometries | null = null;

export const getBottleGeometries = (quality: 'high' | 'medium' | 'low' = 'high'): BottleGeometries => {
  if (cache) return cache;
  const curveSegments = quality === 'low' ? 12 : 28;
  const glass = new THREE.ExtrudeGeometry(bodyShape(), {
    depth: BOTTLE.depth,
    bevelEnabled: true,
    bevelThickness: BOTTLE.bevelThickness,
    bevelSize: BOTTLE.bevelSize,
    bevelSegments: quality === 'low' ? 3 : 8,
    curveSegments,
  });
  glass.translate(0, 0, -BOTTLE.depth / 2);
  glass.computeVertexNormals();

  const liquid = new THREE.ExtrudeGeometry(liquidShape(1.14), {
    depth: BOTTLE.depth - 0.06,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 3,
    curveSegments: 12,
  });
  liquid.translate(0, 0, -(BOTTLE.depth - 0.06) / 2);

  const neck = new THREE.CylinderGeometry(BOTTLE.neckRadius, BOTTLE.neckRadius * 1.05, BOTTLE.neckHeight, 48);
  const collar = new THREE.CylinderGeometry(
    BOTTLE.collarRadius,
    BOTTLE.collarRadius,
    BOTTLE.collarHeight,
    64,
  );
  const cap = ribbedCylinder(BOTTLE.capRadius, BOTTLE.capHeight, 30, 0.01);
  const capTop = new THREE.CircleGeometry(BOTTLE.capRadius - 0.012, 64);
  const label = new THREE.PlaneGeometry(0.66, 0.74);
  cache = { glass, liquid, neck, collar, cap, capTop, label };
  return cache;
};

/** Y positions of the parts (before centerOffset). */
export const PART_Y = {
  neck: BOTTLE.bodyHeight + 0.02 + BOTTLE.neckHeight / 2,
  collar: BOTTLE.bodyHeight + 0.02 + BOTTLE.neckHeight + BOTTLE.collarHeight / 2 - 0.02,
  cap: BOTTLE.bodyHeight + 0.02 + BOTTLE.neckHeight + BOTTLE.collarHeight - 0.02 + BOTTLE.capHeight / 2,
  label: 0.62,
  labelZ: BOTTLE.depth / 2 + BOTTLE.bevelThickness + 0.004,
  nozzle: BOTTLE.bodyHeight + 0.02 + BOTTLE.neckHeight + BOTTLE.collarHeight,
} as const;
