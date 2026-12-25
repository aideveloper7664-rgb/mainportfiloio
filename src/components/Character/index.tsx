import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { useLoading } from "../../context/LoadingProvider";
import { setProgress } from "../Loading";
import { setAllTimeline } from "../utils/GsapScroll";
import { rigModel } from "./Rig";

const CharacterModel = () => {
  const box = useRef<HTMLDivElement>(null);
  const { setLoading } = useLoading();

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(rect.width, rect.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, rect.width / rect.height, 0.1, 50);
    camera.position.set(0, 0, 10.5);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x444466, 1.4));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(2, 4, 5);
    scene.add(key);
    const rim = new THREE.PointLight(0x9b6bff, 14, 16);
    rim.position.set(-3, 1, -2);
    scene.add(rim);

    const holder = new THREE.Group();
    scene.add(holder);

    const progress = setProgress((v) => setLoading(v));
    let disposed = false;
    let spin = 0;
    let bones: ReturnType<typeof rigModel> = null;
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load("/models/sunny.glb", (gltf) => {
      if (disposed) return;
      const model = gltf.scene;
      model.rotation.y = -Math.PI / 2; // face the camera
      bones = rigModel(model);
      const bb = new THREE.Box3().setFromObject(model);
      const size = bb.getSize(new THREE.Vector3());
      const center = bb.getCenter(new THREE.Vector3());
      const s = 5.4 / size.y;
      model.scale.setScalar(s);
      model.position.set(-center.x * s, -center.y * s, -center.z * s);
      holder.add(model);
      progress.loaded().then(() => {
        setAllTimeline();
        spin = Math.PI * 2;
      });
    });

    let tx = 0, ty = 0, base = 0;
    const onMove = (e: MouseEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onClick = () => { if (spin < 0.1) spin = Math.PI * 2; };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("click", onClick);
    const onResize = () => {
      const r = el.getBoundingClientRect();
      renderer.setSize(r.width, r.height);
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const loop = () => {
      if (spin > 0.001) {
        const step = spin * 0.04 + 0.002;
        base += step;
        spin -= step;
      }
      const t = performance.now() / 1000;
      holder.rotation.y += (base + tx * 0.25 - holder.rotation.y) * 0.1;
      if (bones) {
        // head follows the mouse, body breathes and sways
        bones.head.rotation.y += (tx * 0.5 - bones.head.rotation.y) * 0.1;
        bones.head.rotation.z += (-ty * 0.25 - bones.head.rotation.z) * 0.1;
        bones.neck.rotation.y = bones.head.rotation.y * 0.3;
        bones.spine.rotation.z = Math.sin(t * 1.5) * 0.012;
        bones.spine.scale.set(1 + Math.sin(t * 1.5) * 0.006, 1, 1 + Math.sin(t * 1.5) * 0.006);
        bones.hips.rotation.x = Math.sin(t * 0.7) * 0.012;
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (renderer.domElement.parentElement === el) el.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="character-container">
      <div className="character-model" ref={box}>
        <div className="character-rim"></div>
      </div>
    </div>
  );
};

export default CharacterModel;
