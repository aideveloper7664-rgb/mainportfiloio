import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

// 3D head built from Sunny's photo: photo texture + depth (displacement) map
function makeDepthMap() {
  const w = 256, h = 320;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, w, h);
  const blob = (cx: number, cy: number, rx: number, ry: number, v: number) => {
    g.save();
    g.translate(cx * w, cy * h);
    g.scale(rx * w, ry * h);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    const a = Math.round(v * 255);
    gr.addColorStop(0, `rgb(${a},${a},${a})`);
    gr.addColorStop(0.6, `rgb(${a * 0.7},${a * 0.7},${a * 0.7})`);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill();
    g.restore();
  };
  blob(0.5, 0.88, 0.62, 0.34, 0.35); // shoulders
  blob(0.49, 0.6, 0.2, 0.25, 0.45); // neck
  blob(0.49, 0.33, 0.27, 0.32, 1); // head
  blob(0.49, 0.38, 0.12, 0.14, 0.5); // nose/cheek bump
  return new THREE.CanvasTexture(c);
}

const FaceModel = () => {
  const mount = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }
    const W = el.clientWidth || 260;
    const H = Math.round(W * 1.25);
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, W / H, 0.1, 50);
    camera.position.z = 6.2;

    const tex = new THREE.TextureLoader().load("/images/sunny.png");
    tex.colorSpace = THREE.SRGBColorSpace;
    const depth = makeDepthMap();
    const geo = new THREE.PlaneGeometry(3.2, 4, 160, 200);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      displacementMap: depth,
      displacementScale: 0.9,
      roughness: 0.65,
      metalness: 0.05,
    });
    const mesh = new THREE.Mesh(geo, mat);
    const group = new THREE.Group();
    group.add(mesh);
    scene.add(group);

    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(2, 3, 5);
    scene.add(key);
    const rim = new THREE.PointLight(0x7fb2ff, 8, 12);
    rim.position.set(-3, 1, 2);
    scene.add(rim);

    let tx = 0, ty = 0;
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      tx = THREE.MathUtils.clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1.5, 1.5);
      ty = THREE.MathUtils.clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1.5, 1.5);
    };
    window.addEventListener("mousemove", onMove);

    let raf = 0;
    const t0 = performance.now();
    const loop = () => {
      const t = (performance.now() - t0) / 1000;
      const ry = tx * 0.45 + Math.sin(t * 0.8) * 0.12;
      const rx = ty * 0.25;
      group.rotation.y += (ry - group.rotation.y) * 0.08;
      group.rotation.x += (rx - group.rotation.x) * 0.08;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      geo.dispose(); mat.dispose(); tex.dispose(); depth.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === el) el.removeChild(renderer.domElement);
    };
  }, []);

  if (failed)
    return <img src="/images/sunny.png" alt="Sunny Pandit" style={{ width: "100%", borderRadius: 18 }} />;
  return <div ref={mount} className="face-model" />;
};

export default FaceModel;
