// 3D viewer: Three.js (local copy), orbit + zoom, GLB loading
import * as THREE from 'three';
import { OrbitControls } from '../libs/three/controls/OrbitControls.js';
import { GLTFLoader } from '../libs/three/loaders/GLTFLoader.js';

const box = document.getElementById('viewer');
const statusEl = document.getElementById('viewer-status');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.domElement.setAttribute(
  'aria-label',
  '3D viewer. Drag to rotate, scroll or pinch to zoom.',
);
box.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);

// Studio environment for metallic/glossy PBR surfaces
function createEnvironment() {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x2b104f);

  const panels = [];
  const addPanel = (color, intensity, pos, size) => {
    const geo = new THREE.PlaneGeometry(size[0], size[1]);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
    panels.push({ geo, mat });
  };

  addPanel(0xffffff, 2.2, [0, 8, 2], [12, 12]);
  addPanel(0xe2ccff, 1.8, [-8, 3, 4], [10, 6]);
  addPanel(0x995de8, 1.6, [8, 2, -4], [10, 6]);

  const rt = pmrem.fromScene(envScene, 0.04);
  panels.forEach(({ geo, mat }) => {
    geo.dispose();
    mat.dispose();
  });
  pmrem.dispose();
  return rt.texture;
}

scene.environment = createEnvironment();

// Lighting
scene.add(new THREE.HemisphereLight(0xffffff, 0x2b104f, 1.4));

const key = new THREE.DirectionalLight(0xffffff, 2.4);
key.position.set(4, 6, 3);
scene.add(key);

const rim = new THREE.DirectionalLight(0xc599ff, 1.4);
rim.position.set(-4, 2.5, -3);
scene.add(rim);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.autoRotate = !reduce;
controls.autoRotateSpeed = 1.2;

const loader = new GLTFLoader();
let model = null;
let loadToken = 0;

function setStatus(message, isError = false) {
  if (!statusEl) return;
  if (!message) {
    statusEl.hidden = true;
    statusEl.textContent = '';
    statusEl.classList.remove('error');
    return;
  }
  statusEl.hidden = false;
  statusEl.textContent = message;
  statusEl.classList.toggle('error', isError);
}

function disposeObject(root) {
  if (!root) return;
  const mats = new Set();
  const textures = new Set();

  root.traverse((child) => {
    if (!child.isMesh) return;
    child.geometry?.dispose();
    const list = Array.isArray(child.material) ? child.material : [child.material];
    list.forEach((m) => {
      if (!m || mats.has(m)) return;
      mats.add(m);
      for (const keyName of Object.keys(m)) {
        const val = m[keyName];
        if (val && val.isTexture && !textures.has(val)) {
          textures.add(val);
          val.dispose();
        }
      }
      m.dispose();
    });
  });
}

function frame(obj) {
  obj.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(obj);
  const s = b.getSize(new THREE.Vector3()).length();

  if (!Number.isFinite(s) || s === 0) {
    camera.position.set(0, 1.5, 4);
    controls.target.set(0, 0, 0);
    controls.minDistance = 0.5;
    controls.maxDistance = 20;
    controls.update();
    controls.saveState();
    return;
  }

  const c = b.getCenter(new THREE.Vector3());
  obj.position.sub(c);

  camera.near = Math.max(s / 100, 0.001);
  camera.far = Math.max(s * 20, 50);
  camera.updateProjectionMatrix();

  controls.minDistance = s * 0.35;
  controls.maxDistance = s * 5;
  controls.target.set(0, 0, 0);
  camera.position.set(s * 0.6, s * 0.35, s * 0.9);
  controls.update();
  controls.saveState();
}

function clearCurrentModel() {
  if (!model) return;
  scene.remove(model);
  disposeObject(model);
  model = null;
}

function show(rawSrc) {
  const src = (rawSrc || '').trim();
  const token = ++loadToken;

  if (!src) {
    clearCurrentModel();
    setStatus('No model selected.', true);
    return;
  }

  if (location.protocol === 'file:') {
    clearCurrentModel();
    setStatus('Open this site via a local HTTP server to load .glb files.', true);
    return;
  }

  setStatus('Loading...');

  loader.load(
    src,
    (gltf) => {
      if (token !== loadToken) {
        disposeObject(gltf.scene);
        return;
      }
      clearCurrentModel();
      model = gltf.scene;
      scene.add(model);
      frame(model);
      setStatus('');
    },
    (xhr) => {
      if (token !== loadToken || !xhr.total) return;
      const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
      setStatus(`Loading... ${pct}%`);
    },
    (err) => {
      if (token !== loadToken) return;
      clearCurrentModel();
      console.error('GLB load failed:', err);
      setStatus('Failed to load model.', true);
    },
  );
}

function resize() {
  const w = box.clientWidth;
  const h = box.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

new ResizeObserver(resize).observe(box);
resize();
renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});

const chips = [...document.querySelectorAll('[data-model]')];
chips.forEach((b) =>
  b.addEventListener('click', () => {
    chips.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    show(b.dataset.model);
  }),
);

document.getElementById('reset')?.addEventListener('click', () => controls.reset());

const spin = document.getElementById('spin');
if (spin) {
  spin.addEventListener('click', () => {
    controls.autoRotate = !controls.autoRotate;
    spin.setAttribute('aria-pressed', String(controls.autoRotate));
  });
  spin.setAttribute('aria-pressed', String(controls.autoRotate));
}

if (chips.length) {
  show(chips[0].dataset.model);
}