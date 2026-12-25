import * as THREE from "three";

const sm = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Adds a real skeleton (hips > spine > neck > head) to a static scan and
// skins it by height. Returns the bones so they can be animated.
export function rigModel(root: THREE.Object3D) {
  let src: THREE.Mesh | null = null;
  root.traverse((o) => { if (!src && (o as THREE.Mesh).isMesh) src = o as THREE.Mesh; });
  if (!src) return null;
  const mesh = src as THREE.Mesh;
  const geo = mesh.geometry;
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const H = bb.max.y - bb.min.y;
  const at = (f: number) => bb.min.y + H * f; // f = fraction of height

  const hips = new THREE.Bone(); hips.position.set(0, at(0.02), 0);
  const spine = new THREE.Bone(); spine.position.set(0, at(0.4) - at(0.02), 0);
  const neck = new THREE.Bone(); neck.position.set(0, at(0.68) - at(0.4), 0);
  const head = new THREE.Bone(); head.position.set(0, at(0.73) - at(0.68), 0);
  hips.add(spine); spine.add(neck); neck.add(head);

  const pos = geo.attributes.position;
  const idx = new Uint16Array(pos.count * 4);
  const wt = new Float32Array(pos.count * 4);
  for (let i = 0; i < pos.count; i++) {
    const f = (pos.getY(i) - bb.min.y) / H;
    const a = sm(0.2, 0.45, f);   // hips -> spine
    const b = sm(0.5, 0.64, f);  // spine -> neck
    const c = sm(0.67, 0.75, f);  // neck -> head
    const wH = c, wN = b * (1 - c), wS = a * (1 - b), wP = 1 - a;
    idx.set([0, 1, 2, 3], i * 4);
    wt.set([wP, wS, wN, wH], i * 4);
  }
  geo.setAttribute("skinIndex", new THREE.BufferAttribute(idx, 4));
  geo.setAttribute("skinWeight", new THREE.BufferAttribute(wt, 4));

  const skinned = new THREE.SkinnedMesh(geo, mesh.material);
  skinned.frustumCulled = false;
  skinned.add(hips);
  const parent = mesh.parent!;
  parent.add(skinned);
  parent.remove(mesh);
  root.updateMatrixWorld(true); // bones need real world matrices before binding
  skinned.bind(new THREE.Skeleton([hips, spine, neck, head]));
  return { hips, spine, neck, head };
}
