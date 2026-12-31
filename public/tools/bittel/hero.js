// Product hero: swaps each device photo for its 3D model.
// Motion: always turning the same way — a slow drift, then a quick rest of the half turn; while the device is edge-on it swaps
// to its other version (civilian ⇄ military). All devices on the page move in step. Repeat.
// Markup: <span data-device3d="stardust"><img …></span> — the image sets the size and stays as fallback.
import * as THREE from 'three';
import { buildDevice, lightScene, DEVICES } from './devices.js';

const PAD = 0.22; // canvas overhang around the image box, so connectors stay in frame while turning
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Defaults; any element can override with data-slow (deg), data-sway (s), data-turn (s), data-slowcurve, data-fastcurve
const DEF = { slow: 90, sway: 2.5, turn: 0.7, slowcurve: 'linear', fastcurve: 'join' }; // option D (approved)
// slow-phase curves (0→1)
const SLOWC = {
  linear: (x) => x,
  sine: (x) => 0.5 - 0.5 * Math.cos(Math.PI * x), // eases out of / into each fast turn
};
// fast-phase curves (0→1); 'join' leaves the slow phase at the same speed (needs linear slow)
const FASTC = {
  cubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  quart: (x) => (x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2),
  expo: (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  back: (x) => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
  softback: (x) => { const e = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, c = 1.2; const b = 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); return x < 0.6 ? e : e + (b - e) * ((x - 0.6) / 0.4); },
};
const altOf = (id) => { const a = id.endsWith('-civ') ? id.replace(/-civ$/, '-mil') : id.endsWith('-mil') ? id.replace(/-mil$/, id.startsWith('bittel') ? '-civ' : '') : id + '-mil'; return DEVICES[a] ? a : null; };
const T0 = performance.now(); // shared clock so every device turns together

async function mount(el) {
  const img = el.querySelector('img');
  const cv = document.createElement('canvas');
  cv.className = 'd3d';
  el.append(cv);
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  lightScene(R, scene);
  const cam = new THREE.PerspectiveCamera(14, 1, 1, 5000);
  const spin = new THREE.Group(); scene.add(spin);

  // product hero (default): option D with the civilian ⇄ military swap on each fast half turn.
  // data-motion="slow": a steady slow turn, one version only (used by the solution pages' product cards).
  const slowOnly = el.dataset.motion === 'slow';
  const id = el.dataset.device3d, altId = slowOnly ? null : altOf(id);
  const [{ group, box }, alt] = await Promise.all([buildDevice(id), altId ? buildDevice(altId) : null]);
  spin.add(group);
  const variants = [group];
  if (alt) { alt.group.visible = false; spin.add(alt.group); variants.push(alt.group); }
  let shown = 0;
  // data-span: model units (mm) that fill the box height. Give devices one shared span so they keep their real relative size
  const h = +el.dataset.span || box.max.y - box.min.y;

  function fit() {
    const w = el.clientWidth, hh = el.clientHeight; if (!w || !hh) return;
    const cw = w * (1 + PAD * 2), ch = hh * (1 + PAD * 2);
    R.setSize(cw, ch, false); cam.aspect = cw / ch;
    // model height fills the image height
    const d = (h / 2) * (1 + PAD * 2) / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    cam.position.set(0, 0, d); cam.near = d / 10; cam.far = d * 10; cam.updateProjectionMatrix();
  }
  new ResizeObserver(fit).observe(el); fit();

  const o = el.dataset, SLOW = THREE.MathUtils.degToRad(+(o.slow ?? DEF.slow)), SWAY = +(o.sway ?? DEF.sway), TURN = +(o.turn ?? DEF.turn);
  const sc = SLOWC[o.slowcurve ?? DEF.slowcurve] || SLOWC.linear, fcName = o.fastcurve ?? DEF.fastcurve, fc = FASTC[fcName];
  let vis = true, last = performance.now();
  let clock = 0, swappedCycle = -1;
  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(el);
  (function loop(t) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, ((t ?? last) - last) / 1000); last = t ?? last;
    if (!vis) return;
    if (!reduce) clock = ((t ?? last) - T0) / 1000;
    if (slowOnly) { spin.rotation.y = clock * 0.45; R.render(scene, cam); return; }
    const cyc = Math.floor(clock / (SWAY + TURN)), c = clock - cyc * (SWAY + TURN), base = variants.length > 1 ? cyc * Math.PI : 0;
    // one direction only: a slow 75° drift around front-on, then the remaining 160° fast, joined at equal speed
    const half = variants.length > 1 ? Math.PI : Math.PI * 2, slow = SLOW, fast = half - slow;
    let yaw;
    if (c < SWAY) yaw = base - slow / 2 + slow * sc(c / SWAY);
    else {
      const p = (c - SWAY) / TURN;
      if (fc) yaw = base + slow / 2 + fast * fc(p);
      else { const k = Math.min(1, (slow / SWAY) * TURN / fast); yaw = base + slow / 2 + fast * ((1 - k) * (0.5 - 0.5 * Math.cos(Math.PI * p)) + k * p); } // join
    }
    if (variants.length > 1) {
      // version comes from the shared clock (half turns done so far), so every device on the page is
      // civilian or military together, even if one loaded late or sat off-screen
      const n = cyc + (yaw - base > Math.PI / 2 ? 1 : 0), want = ((n % 2) + 2) % 2;
      if (want !== shown || swappedCycle !== n) {
        variants[shown].visible = false; shown = want; variants[shown].visible = true; swappedCycle = n;
        variants[shown].rotation.y = -n * Math.PI; // the new version arrives front-on, not showing its back
      }
    }
    spin.rotation.y = yaw;
    R.render(scene, cam);
  })();
  requestAnimationFrame(() => el.classList.add('d3d-ready'));
  if (img) img.setAttribute('aria-hidden', 'false');
}

document.querySelectorAll('[data-device3d]').forEach((el) => mount(el).catch((e) => console.error(e)));
