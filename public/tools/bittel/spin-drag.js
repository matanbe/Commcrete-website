// Satlink calculator device boxes: the realistic 3D model turns slowly and can be dragged round.
// Markup: <div data-spin3d="flipper|stardust|vts-300|…"> … </div> (ids from /tools/models/catalog.js). Change the attribute to swap models;
// an empty value (no model for that device) hides the canvas and the box shows its photo instead.
import * as THREE from 'three';
import { lightScene } from './devices.js';
// Same models, materials and light as the product pages (built in /tools/models)
import { buildModel, MATERIALS, grain, MODELS } from '../models/catalog.js';

// Matan's light/material settings from /tools/models (same as models/view3d.js)
const SET = { exposure: 0.7, env: 0.25, key: 2.95, keyAz: -31, keyEl: 55, rim: 0.25, rimAz: 21, rimEl: -3, fill: 1, grain: 0.5, grainScale: 1.5 };
const GRAINED = ['tan', 'navy', 'graphite', 'black', 'alu', 'rack', 'rackCover']; // handhelds stay smooth, as in the product hero
const HAND = new Set(MODELS.filter((m) => m.hand).map((m) => m.id)); // lit like the product hero (see below)
grain.repeat.set(SET.grainScale, SET.grainScale);
GRAINED.forEach((k) => { const m = MATERIALS[k]; if (m) { m.bumpMap = grain; m.bumpScale = SET.grain; m.needsUpdate = true; } });
const polar = (L, az, el) => { az = THREE.MathUtils.degToRad(az); el = THREE.MathUtils.degToRad(el); L.position.set(350 * Math.cos(el) * Math.sin(az), 350 * Math.sin(el), 350 * Math.cos(el) * Math.cos(az)); };

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BASE = reduce ? 0 : 0.35; // rad/s idle turn
const FILL = 0.8; // share of the box the model's turning footprint fills

function mount(el) {
  const cv = document.createElement('canvas');
  cv.className = 'spin3d';
  el.append(cv);
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const { key, rim } = lightScene(R, scene);
  const sky = new THREE.HemisphereLight(0xdfe6ff, 0x2a2622, SET.fill); scene.add(sky);
  // handhelds: the product-hero light (devices.js defaults) so the orange matches the hero; others: catalog light
  function light(hand) {
    if (hand) { R.toneMappingExposure = 1; scene.environmentIntensity = 0.8; key.intensity = 1.6; key.position.set(-150, 200, 250); rim.intensity = 1.2; rim.position.set(200, 80, -200); sky.intensity = 0; }
    else { R.toneMappingExposure = SET.exposure; scene.environmentIntensity = SET.env; key.intensity = SET.key; polar(key, SET.keyAz, SET.keyEl); rim.intensity = SET.rim; polar(rim, SET.rimAz, SET.rimEl); sky.intensity = SET.fill; }
  }
  light(false);
  const cam = new THREE.PerspectiveCamera(20, 1, 1, 5000);
  const tilt = new THREE.Group(); tilt.rotation.x = 0.18; scene.add(tilt);
  const spin = new THREE.Group(); tilt.add(spin);
  const cache = {};
  let cur = null, size = 1, yaw = -0.5, vel = BASE, drag = null, req = 0, vis = true;

  function fit() {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    R.setSize(w, h, false); cam.aspect = w / h;
    const d = (size / 2 / FILL) / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    cam.position.set(0, 0, d); cam.near = d / 10; cam.far = d * 10; cam.updateProjectionMatrix();
  }
  new ResizeObserver(fit).observe(el);

  async function show(id) {
    const n = ++req;
    if (!id) { el.classList.remove('spin3d-on'); if (cur) cur.visible = false; return; }
    cache[id] ??= buildModel(id);
    const { group, box } = await cache[id];
    if (n !== req) return;
    if (cur) cur.visible = false;
    if (!group.parent) spin.add(group);
    group.visible = true; cur = group; light(HAND.has(id));
    const s = box.getSize(new THREE.Vector3());
    const flat = s.y < Math.max(s.x, s.z) * 0.5; // vehicle / rack units lie flat: look down on them more
    tilt.rotation.x = flat ? 0.6 : 0.18;
    size = flat ? Math.hypot(s.x, s.z) * 0.85 : Math.max(s.y, Math.hypot(s.x, s.z)); // turning footprint, so it never clips while spinning
    fit();
    el.classList.add('spin3d-on');
  }

  // drag to turn; on release it keeps the flick, then eases back to the idle turn
  cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, t: e.timeStamp }; vel = 0; cv.setPointerCapture(e.pointerId); el.classList.add('grabbing'); });
  cv.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dt = Math.max(1, e.timeStamp - drag.t) / 1000;
    const a = (dx / el.clientWidth) * Math.PI * 1.6;
    yaw += a; vel = THREE.MathUtils.clamp(a / dt, -8, 8);
    drag.x = e.clientX; drag.t = e.timeStamp;
  });
  const end = () => { drag = null; el.classList.remove('grabbing'); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);

  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(el);
  let last = performance.now();
  (function loop(t) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    if (!vis || !cur) return;
    if (!drag) { vel += (BASE - vel) * Math.min(1, dt * 1.5); yaw += vel * dt; }
    spin.rotation.y = yaw;
    R.render(scene, cam);
  })(last);

  new MutationObserver(() => show(el.dataset.spin3d)).observe(el, { attributes: true, attributeFilter: ['data-spin3d'] });
  show(el.dataset.spin3d);
}

document.querySelectorAll('[data-spin3d]').forEach((el) => mount(el));
