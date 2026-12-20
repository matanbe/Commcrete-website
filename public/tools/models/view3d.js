// Product models on the site: each element shows a model as a line drawing (front-on) and turns into the
// realistic model on hover. One shared WebGL renderer draws every view into its own 2D canvas, so a page can
// hold any number of them. The two looks are cross-faded as images (no see-through geometry mid-fade).
//
//   <div data-model3d="sd-200" data-motion="spin|tilt" data-hover=".card"></div>
//   data-motion  spin: turns slowly around the vertical axis while hovered, comes back to the front on leave,
//                      then fades back to lines.   tilt: eases a little to the left and up (default)
//   data-hover   closest ancestor that triggers the hover (default: the element itself)
//   data-fill    colour behind the lines (default: none — transparent, hidden lines still removed)
//   data-pad     extra canvas around the element, as a fraction (default 0.15), so turning never clips
//   data-fit     share of the element the front view fills (default 0.9)
//   data-align   left | center (default center)
import * as THREE from 'three';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { lightScene } from '../bittel/devices.js';
import { buildModel, toWire, MATERIALS, grain, MODELS } from './catalog.js';

// Matan's light/material settings from /tools/models
const SET = { exposure: 0.7, env: 0.25, key: 2.95, keyAz: -31, keyEl: 55, rim: 0.25, rimAz: 21, rimEl: -3, fill: 1, grain: 0.5, grainScale: 1.5 };
const GRAINED = ['tan', 'navy', 'graphite', 'black', 'alu', 'rack', 'rackCover']; // handhelds stay smooth, as in the product hero
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
R.setPixelRatio(1); R.setClearColor(0, 0);
const scene = new THREE.Scene();
const { key, rim } = lightScene(R, scene);
const sky = new THREE.HemisphereLight(0xdfe6ff, 0x2a2622, SET.fill); scene.add(sky);
const polar = (L, az, el) => { az = THREE.MathUtils.degToRad(az); el = THREE.MathUtils.degToRad(el); L.position.set(350 * Math.cos(el) * Math.sin(az), 350 * Math.sin(el), 350 * Math.cos(el) * Math.cos(az)); };
R.toneMappingExposure = SET.exposure; scene.environmentIntensity = SET.env;
key.intensity = SET.key; polar(key, SET.keyAz, SET.keyEl); rim.intensity = SET.rim; polar(rim, SET.rimAz, SET.rimEl);
grain.repeat.set(SET.grainScale, SET.grainScale);
// Handhelds (Bittel / Stardust / Flipper) are lit exactly like the product hero (bittel/hero.js → devices.js lightScene
// defaults), so their orange matches the hero everywhere. Everything else keeps the catalog light above.
const HAND = new Set(MODELS.filter((m) => m.hand).map((m) => m.id));
const catLight = { exp: SET.exposure, env: SET.env, key: SET.key, keyPos: key.position.clone(), rim: SET.rim, rimPos: rim.position.clone(), sky: SET.fill };
const heroLight = { exp: 1, env: 0.8, key: 1.6, keyPos: new THREE.Vector3(-150, 200, 250), rim: 1.2, rimPos: new THREE.Vector3(200, 80, -200), sky: 0 };
function useLight(L) { R.toneMappingExposure = L.exp; scene.environmentIntensity = L.env; key.intensity = L.key; key.position.copy(L.keyPos); rim.intensity = L.rim; rim.position.copy(L.rimPos); sky.intensity = L.sky; }
GRAINED.forEach((k) => { const m = MATERIALS[k]; if (m) { m.bumpMap = grain; m.bumpScale = SET.grain; m.needsUpdate = true; } });

const cam = new THREE.PerspectiveCamera(16, 1, 10, 5000);
const T = Math.tan(THREE.MathUtils.degToRad(8));

// silhouette pass: outlines rounded bodies, which have no crease edges
const rt = new THREE.WebGLRenderTarget(1, 1, { depthTexture: new THREE.DepthTexture(1, 1) });
const outMat = new THREE.ShaderMaterial({
  transparent: true, depthTest: false, depthWrite: false,
  uniforms: { tDepth: { value: rt.depthTexture }, res: { value: new THREE.Vector2(1, 1) }, near: { value: 1 }, far: { value: 100 }, col: { value: new THREE.Color() }, op: { value: 0.9 } },
  vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tDepth; uniform vec2 res; uniform float near, far, op; uniform vec3 col;
    float lin(vec2 uv){ float z = texture2D(tDepth, uv).x * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
    void main(){
      vec2 q = gl_FragCoord.xy / res, p = 1.0 / res;
      float c = lin(q), l = lin(q - vec2(p.x, 0.0)), r = lin(q + vec2(p.x, 0.0)), d = lin(q - vec2(0.0, p.y)), u = lin(q + vec2(0.0, p.y));
      float e = max(abs(l + r - 2.0 * c), abs(u + d - 2.0 * c)) / min(c, far * 0.5);
      float a = smoothstep(0.004, 0.012, e); if (a < 0.01) discard;
      gl_FragColor = vec4(col, a * op);
    }`,
});
outMat.toneMapped = false;
const outScene = new THREE.Scene(), outCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
outScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), outMat));

const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const views = [];
let raf = 0;
const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
let last = 0;

class View {
  constructor(el) {
    this.el = el; this.id = el.dataset.model3d; this.motion = el.dataset.motion || 'tilt';
    this.pad = +(el.dataset.pad ?? (el.dataset.model3d === 'sd-301' ? 0.3 : 0.15)); this.fit = +(el.dataset.fit ?? 0.9); this.align = el.dataset.align || 'center';
    this.cv = document.createElement('canvas'); this.cv.className = 'm3d';
    Object.assign(this.cv.style, { position: 'absolute', pointerEvents: 'none', left: `${-this.pad * 100}%`, top: `${-this.pad * 100}%`, width: `${100 + this.pad * 200}%`, height: `${100 + this.pad * 200}%`, maxWidth: 'none', maxHeight: 'none' });
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.append(this.cv); this.ctx = this.cv.getContext('2d');
    this.k = 0; this.want = 0; this.yaw = 0; this.pitch = 0; this.tilt = 0; this.vel = 0; this.homing = false;
    this.tiltPitch = +(el.dataset.spinPitch ?? (this.id === 'sd-301' ? 0.42 : 0.1));
    this.exposure = +(el.dataset.exposure ?? SET.exposure); // per-place brightness of the realistic model (default: shared setting)
    const fillCol = el.dataset.fill;
    this.line = new LineMaterial({ color: new THREE.Color(el.dataset.line || '#e6e1da'), linewidth: +(el.dataset.lw || 1), transparent: true, opacity: 0.85 });
    this.lineCol = this.line.color.clone();
    this.fillMat = fillCol
      ? new THREE.MeshBasicMaterial({ color: fillCol, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })
      : new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    const trigger = el.closest(el.dataset.hover || '*') || el;
    trigger.addEventListener('pointerenter', () => this.hover(true));
    trigger.addEventListener('pointerleave', () => this.hover(false));
    new ResizeObserver(() => this.draw()).observe(el);
    this.ready = buildModel(this.id).then(({ group, box }) => {
      this.full = group; this.wire = toWire(group, this.line, this.fillMat);
      this.box = box; this.pivot = new THREE.Group(); this.spin = new THREE.Group(); this.spin.rotation.order = 'YXZ';
      this.pivot.add(this.spin); this.spin.add(this.full, this.wire);
      this.lines = []; this.wire.traverse((o) => { if (o.type === 'LineSegments2') this.lines.push(o); });
      el.classList.add('m3d-ready'); this.draw();
    });
  }
  hover(on) {
    this.want = on ? 1 : 0;
    if (this.motion === 'spin') { if (on) this.homing = false; else { this.homing = true; this.home = Math.round(this.yaw / (Math.PI * 2)) * Math.PI * 2; } }
    kick();
  }
  // advance; returns true while still moving
  step(dt) {
    if (!this.full) return false;
    let moving = false;
    if (this.motion === 'spin') {
      if (this.want) { // speed up to a slow, steady turn; tip the body a little toward the viewer
        this.vel = Math.min(0.55, this.vel + dt * 0.9); this.yaw += this.vel * dt;
        this.tilt = Math.min(1, this.tilt + dt / 0.8); this.k = Math.min(1, this.k + dt / 0.45); moving = true;
      } else if (this.homing) { // carry on the same way back to the front, slowing into it
        // shortest way to the front: finish the turn or go back, whichever is nearer; fast, easing in
        const rem = this.home - this.yaw, target = Math.sign(rem) * Math.max(0.5, Math.min(5, Math.abs(rem) * 5));
        this.vel += (target - this.vel) * Math.min(1, dt * 12);
        const step = this.vel * dt; this.yaw = Math.abs(step) >= Math.abs(rem) && Math.sign(step) === Math.sign(rem) ? this.home : this.yaw + step;
        this.tilt = Math.max(0, this.tilt - dt / 0.8);
        if (Math.abs(this.home - this.yaw) < 1e-4) { this.yaw = 0; this.home = 0; this.homing = false; this.vel = 0; }
        moving = true;
      } else if (this.k > 0 || this.tilt > 0) { // at the front: back to lines
        this.tilt = Math.max(0, this.tilt - dt / 0.8); this.k = Math.max(0, this.k - dt / 0.35); moving = true;
      }
      this.spin.rotation.set(this.tiltPitch * ease(this.tilt), this.yaw, 0);
    } else { // tilt: fade in with the turn; on leave turn back, then fade to lines
      const tgt = this.want;
      if (this.tilt !== tgt) { this.tilt = tgt > this.tilt ? Math.min(1, this.tilt + dt / 0.9) : Math.max(0, this.tilt - dt / 0.9); moving = true; }
      const kt = tgt ? 1 : this.tilt < 0.15 ? 0 : 1;
      if (this.k !== kt) { this.k = kt > this.k ? Math.min(1, this.k + dt / 0.35) : Math.max(0, this.k - dt / 0.35); moving = true; }
      const e = ease(this.tilt); this.spin.rotation.set(-0.22 * e, -0.42 * e, 0);
    }
    if (reduce) { this.k = this.want; this.tilt = 0; this.yaw = 0; this.spin.rotation.set(0, 0, 0); moving = false; }
    return moving;
  }
  draw() {
    if (!this.full) return;
    const r = this.el.getBoundingClientRect(); if (!r.width || !r.height) return;
    const dpr = Math.min(devicePixelRatio, 2), W = Math.round(r.width * (1 + 2 * this.pad) * dpr), H = Math.round(r.height * (1 + 2 * this.pad) * dpr);
    if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; }
    const cw = R.domElement.width, ch = R.domElement.height;
    if (cw < W || ch < H) { R.setSize(Math.max(cw, W), Math.max(ch, H), false); rt.setSize(R.domElement.width, R.domElement.height); }
    const RW = R.domElement.width, RH = R.domElement.height;
    // camera: the front view fills `fit` of the element (not the padded canvas)
    const s = this.box.getSize(new THREE.Vector3()), aspect = W / H, inner = 1 / (1 + 2 * this.pad);
    const d = Math.max(s.y / 2 / (T * inner * this.fit), s.x / 2 / (T * aspect * inner * this.fit)) + s.z / 2;
    cam.aspect = aspect; cam.position.set(0, 0, d); cam.near = d / 8; cam.far = d * 4; cam.updateProjectionMatrix();
    if (this.align === 'left') { // shift so the front view's left edge meets the element's left edge
      const half = T * (d - s.z / 2) * aspect; // half the visible width at the front face
      this.pivot.position.x = -half * inner + s.x / 2;
    } else this.pivot.position.x = 0;
    this.line.resolution.set(W, H); outMat.uniforms.res.value.set(RW, RH);
    outMat.uniforms.near.value = cam.near; outMat.uniforms.far.value = cam.far; outMat.uniforms.col.value.copy(this.lineCol);
    scene.add(this.pivot);
    R.setViewport(0, 0, W, H); R.setScissor(0, 0, W, H); R.setScissorTest(true);
    const x = this.ctx; x.clearRect(0, 0, W, H);
    if (this.k < 1) { // line drawing + silhouette
      this.full.visible = false; this.wire.visible = true;
      this.lines.forEach((l) => (l.visible = false)); R.setRenderTarget(rt); R.setViewport(0, 0, W, H); R.clear(); R.render(scene, cam); R.setRenderTarget(null);
      this.lines.forEach((l) => (l.visible = true)); R.clear(); R.render(scene, cam);
      R.autoClear = false; R.render(outScene, outCam); R.autoClear = true;
      x.globalAlpha = 1; x.drawImage(R.domElement, 0, RH - H, W, H, 0, 0, W, H);
    }
    if (this.k > 0) { // realistic model on top
      this.full.visible = true; this.wire.visible = false;
      if (HAND.has(this.id)) useLight(heroLight); else R.toneMappingExposure = this.exposure;
      R.clear(); R.render(scene, cam);
      useLight(catLight);
      x.globalAlpha = ease(this.k); x.drawImage(R.domElement, 0, RH - H, W, H, 0, 0, W, H);
    }
    x.globalAlpha = 1; scene.remove(this.pivot); R.setScissorTest(false);
  }
}

function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  let any = false;
  for (const v of views) if (v.step(dt)) { any = true; v.draw(); }
  raf = any ? requestAnimationFrame(loop) : 0;
}

// build lazily, a little before each element scrolls into view
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); views.push(new View(e.target)); } }), { rootMargin: '400px' });
export function mountAll(root = document) { root.querySelectorAll('[data-model3d]').forEach((el) => { if (!el.dataset.m3d) { el.dataset.m3d = '1'; io.observe(el); } }); }
mountAll();
