import * as THREE from "three";

const sm = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Skeleton: hips > spine > neck > head, and spine > upper arm > forearm (both sides)
export function rigModel(root: THREE.Object3D) {
  let src: THREE.Mesh | null = null;
  root.traverse((o) => { if (!src && (o as THREE.Mesh).isMesh) src = o as THREE.Mesh; });
  if (!src) return null;
  const mesh = src as THREE.Mesh;
  const geo = mesh.geometry;
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const H = bb.max.y - bb.min.y;
  const at = (f: number) => bb.min.y + H * f;
  const zc = (bb.max.z + bb.min.z) / 2;
  const ZW = (bb.max.z - bb.min.z) / 2; // half width (sideways axis of the scan)
  const armZ = ZW * 0.55;

  const hips = new THREE.Bone(); hips.position.set(0, at(0.02), 0);
  const spine = new THREE.Bone(); spine.position.set(0, at(0.4) - at(0.02), 0);
  const neck = new THREE.Bone(); neck.position.set(0, at(0.68) - at(0.4), 0);
  const head = new THREE.Bone(); head.position.set(0, at(0.73) - at(0.68), 0);
  hips.add(spine); spine.add(neck); neck.add(head);
  const mkArm = (s: number) => {
    const ua = new THREE.Bone(); ua.position.set(0, at(0.64) - at(0.4), s * armZ);
    const fa = new THREE.Bone(); fa.position.set(0, at(0.4) - at(0.64), 0);
    spine.add(ua); ua.add(fa);
    return { ua, fa };
  };
  const L = mkArm(-1), R = mkArm(1);
  // bone order: 0 hips, 1 spine, 2 neck, 3 head, 4 uaL, 5 faL, 6 uaR, 7 faR
  const bones = [hips, spine, neck, head, L.ua, L.fa, R.ua, R.fa];

  const pos = geo.attributes.position;
  const idx = new Uint16Array(pos.count * 4);
  const wt = new Float32Array(pos.count * 4);
  const w = new Array(8).fill(0);
  for (let i = 0; i < pos.count; i++) {
    const f = (pos.getY(i) - bb.min.y) / H;
    const z = pos.getZ(i) - zc;
    const a = sm(0.2, 0.45, f), b = sm(0.5, 0.64, f), c = sm(0.67, 0.75, f);
    w.fill(0);
    w[3] = c; w[2] = b * (1 - c); w[1] = a * (1 - b); w[0] = 1 - a;
    const arm = sm(0.55, 0.9, Math.abs(z) / ZW) * (1 - sm(0.66, 0.74, f)) * sm(0.12, 0.3, f);
    if (arm > 0) {
      const fore = 1 - sm(0.36, 0.46, f);
      const side = z < 0 ? 4 : 6;
      for (let k = 0; k < 4; k++) w[k] *= 1 - arm;
      w[side] = arm * (1 - fore); w[side + 1] = arm * fore;
    }
    const order = w.map((v, k) => [v, k]).sort((p, q) => q[0] - p[0]).slice(0, 4);
    const sum = order.reduce((s, o) => s + o[0], 0) || 1;
    order.forEach((o, k) => { idx[i * 4 + k] = o[1]; wt[i * 4 + k] = o[0] / sum; });
  }
  geo.setAttribute("skinIndex", new THREE.BufferAttribute(idx, 4));
  geo.setAttribute("skinWeight", new THREE.BufferAttribute(wt, 4));

  const skinned = new THREE.SkinnedMesh(geo, mesh.material);
  skinned.frustumCulled = false;
  skinned.add(hips);
  const parent = mesh.parent!;
  parent.add(skinned);
  parent.remove(mesh);
  root.updateMatrixWorld(true);
  skinned.bind(new THREE.Skeleton(bones));
  return { hips, spine, neck, head, uaL: L.ua, faL: L.fa, uaR: R.ua, faR: R.fa };
}

// Desk + laptop (laptop back faces the camera, screen faces the character)
export function buildDesk() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x3a2a22, roughness: 0.6 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.18, 2.6), wood);
  top.position.set(0, -1.55, 1.9);
  const front = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.2, 0.15), wood);
  front.position.set(0, -2.7, 3.15);
  g.add(top, front);
  const metal = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.7, roughness: 0.35 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.5), metal);
  base.position.set(0, -1.42, 1.9);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.95, 0.06), metal);
  lid.position.set(0, -0.98, 2.5);
  lid.rotation.x = -0.22;
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), new THREE.MeshBasicMaterial({ color: 0xc8b6ff }));
  glow.position.set(0, -0.98, 2.55); glow.rotation.x = -0.22;
  g.add(base, lid, glow);
  const screenLight = new THREE.PointLight(0x8fb8ff, 8, 7);
  screenLight.position.set(0, -0.6, 1.6);
  g.add(screenLight);
  return g;
}
