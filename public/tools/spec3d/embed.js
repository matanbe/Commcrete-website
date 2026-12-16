// Rotating line-drawing viewer for the specs section.
// Mounts on [data-cd-mount], loads /media/models/<id>.glb, exposes mount.cdViewer.setDrawing(id).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

const CSS = `
.s3d{position:relative;width:100%;height:100%;cursor:grab;touch-action:pan-y}
.s3d:active{cursor:grabbing}
.s3d canvas{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .6s}
.s3d.ready canvas{opacity:1}
.s3d-ui{position:absolute;left:0;right:0;bottom:18px;display:flex;justify-content:center;gap:6px;flex-wrap:wrap;padding:0 16px}
.s3d-ui button{font:500 13px inherit;font-family:inherit;color:rgba(255,255,255,.62);background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);height:34px;padding:0 14px;cursor:pointer}
.s3d-ui button[aria-pressed=true]{color:#181a20;background:#ef7946;border-color:#ef7946}
.s3d-ui button:focus-visible{outline:2px solid #ef7946;outline-offset:2px}`;

const VIEWS = [['3q', '3/4', -0.6, 0.28], ['front', 'Front', 0, 0], ['side', 'Side', -Math.PI / 2, 0], ['top', 'Top', 0, Math.PI / 2 - 0.001]];
// Models exported upside down: rotate 180° around Z
const FLIP = new Set(['ats-500', 'mts-400', 'vts-300']);
const loader = new GLTFLoader();
const cache = new Map();
const load = (id) => {
  if (!cache.has(id)) cache.set(id, loader.loadAsync(`/media/models/${id}.glb`));
  return cache.get(id);
};

function createViewer(mount, { fill = '#181a20' } = {}) {
  if (!document.getElementById('s3d-css')) {
    const st = document.createElement('style'); st.id = 's3d-css'; st.textContent = CSS; document.head.append(st);
  }
  const root = document.createElement('div'); root.className = 's3d';
  const cv = document.createElement('canvas');
  const ui = document.createElement('div'); ui.className = 's3d-ui';
  root.append(cv, ui); mount.append(root);

  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(16, 1, 1, 4000);
  const pivot = new THREE.Group(), spin = new THREE.Group(); pivot.add(spin); scene.add(pivot);
  const fillMat = new THREE.MeshBasicMaterial({ color: fill, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const line = new LineMaterial({ color: 0xffffff, linewidth: 1.25, transparent: true, opacity: 0.95 });
  let size = 100, current = null, token = 0;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let yaw = VIEWS[0][2], pitch = VIEWS[0][3], ty = yaw, tp = pitch, vel = 0, auto = true, drag = null, idle = 0;

  const btns = VIEWS.map(([key, label, a, p]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
    b.setAttribute('aria-pressed', String(key === '3q'));
    b.onclick = () => {
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      ty = a + Math.round((yaw - a) / (2 * Math.PI)) * 2 * Math.PI; tp = p; auto = key === '3q'; vel = 0; idle = 0;
    };
    ui.append(b); return b;
  });

  root.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.s3d-ui')) return;
    drag = { x: e.clientX, y: e.clientY }; root.setPointerCapture(e.pointerId); auto = false; vel = 0;
  });
  root.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY };
    ty += dx * 0.008; tp = Math.max(-0.3, Math.min(Math.PI / 2 - 0.001, tp + dy * 0.006)); vel = dx * 0.008;
  });
  const up = () => { drag = null; idle = 0; };
  root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);

  function fit() {
    const w = root.clientWidth, h = root.clientHeight; if (!w || !h) return;
    R.setSize(w, h, false); line.resolution.set(w, h); cam.aspect = w / h;
    const d = size / 1.0 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) / Math.min(1, cam.aspect);
    cam.position.set(0, -size * 0.06, d); cam.near = d / 10; cam.far = d * 10; cam.updateProjectionMatrix();
  }
  new ResizeObserver(fit).observe(root);

  function build(gltf, id) {
    const m = gltf.scene.clone(true);
    if (FLIP.has(id)) { m.rotation.z = Math.PI; m.updateMatrixWorld(true); }
    const box = new THREE.Box3().setFromObject(m), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
    const g = new THREE.Group(); m.position.sub(c); g.add(m);
    const meshes = []; m.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((o) => {
      o.material = fillMat;
      const pos = new THREE.EdgesGeometry(o.geometry, 12).attributes.position.array;
      o.add(new LineSegments2(new LineSegmentsGeometry().setPositions(pos), line));
    });
    return { g, size: Math.max(s.x, s.y, s.z) };
  }

  async function setDrawing(id) {
    const t = ++token;
    root.classList.remove('ready');
    let gltf; try { gltf = await load(id); } catch (e) { console.error(e); return; }
    if (t !== token) return;
    if (current) spin.remove(current);
    const b = build(gltf, id); current = b.g; size = b.size; spin.add(current); fit();
    btns[0].click();
    requestAnimationFrame(() => root.classList.add('ready'));
  }

  let last = performance.now(), vis = true;
  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(root);
  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (!vis || !current) return;
    if (!drag) {
      if (Math.abs(vel) > 1e-4) { ty += vel; vel *= 0.94; } else if (!auto && (idle += dt) > 4 && tp < 1) auto = true;
      if (auto && !reduce) ty += dt * 0.2;
    }
    yaw += (ty - yaw) * (drag ? 0.35 : 0.06); pitch += (tp - pitch) * 0.06;
    spin.rotation.y = yaw; pivot.rotation.x = pitch;
    R.render(scene, cam);
  }
  requestAnimationFrame(frame);
  return { setDrawing };
}

document.querySelectorAll('[data-cd-mount]').forEach((mount) => {
  const viewer = createViewer(mount);
  mount.cdViewer = viewer;
  if (mount.dataset.cdInitial) viewer.setDrawing(mount.dataset.cdInitial);
});
