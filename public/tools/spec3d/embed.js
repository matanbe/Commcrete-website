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
.s3d-ui{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;gap:0;flex-wrap:wrap;padding:0}
.s3d-ui button+button{margin-left:-1px}
.s3d-ui button{font:500 13px inherit;font-family:inherit;color:rgba(255,255,255,.62);background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);height:34px;padding:0 14px;cursor:pointer}
.s3d-ui button[aria-pressed=true]{color:#181a20;background:#ef7946;border-color:#ef7946}
.s3d-ui button:focus-visible{outline:2px solid #ef7946;outline-offset:2px}
.s3d-ann{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.s3d-ann span{position:absolute;left:0;top:0;white-space:nowrap;font:500 11px/1 inherit;font-family:inherit;letter-spacing:.06em;transition:opacity .25s;will-change:transform}
.s3d-ann .dim{color:#181a20;background:#ef7946;padding:3px 6px 2px;font-size:11px;font-weight:600}
.s3d-ann .dims{position:absolute;inset:0;width:100%;height:100%;overflow:visible;transition:opacity .25s}
.s3d-ann .dims path{fill:none;stroke:#ef7946;stroke-width:1}
.s3d-ann .port{text-transform:uppercase;padding-bottom:var(--h,26px)}
.s3d-ann .port b{display:block;font:inherit;font-weight:600;font-size:10px;color:#181a20;background:#e2dcd4;padding:3px 6px 2px}
.s3d-ann .port::before{content:"";position:absolute;left:50%;bottom:0;width:1px;height:calc(var(--h,26px) - 4px);background:#8a8d93}
.s3d-ann .port::after{content:"";position:absolute;left:calc(50% - 2.5px);bottom:-2.5px;width:5px;height:5px;border-radius:50%;background:#8a8d93}`;

// Connector callouts: node name in the STEP export → label. First match wins; parts (nuts, o-rings, cables, pins) skipped.
const PORTS = [[/N.?type/i, 'N-type'], [/SMA.?MCX/i, 'SMA'], [/TNC/i, 'TNC'], [/tvs07|38999/i, 'MIL-DTL-38999'], [/RJ.?45/i, 'RJ-45'],
  [/usb.?cover/i, 'USB'], [/fischer/i, 'Fischer'], [/switch.?c/i, 'Switch']];
const SKIP = /nut|o.?ring|cable|pin.?for|board|footprint/i;

const VIEWS = [['3q', '3D', -0.6, 0.28], ['front', 'Front', 0, 0], ['side', 'Side', -Math.PI / 2, 0], ['back', 'Back', Math.PI, 0], ['top', 'Top', 0, Math.PI / 2 - 0.001]];
// Models exported upside down: rotate 180° around Z
const FLIP = new Set(['ats-500', 'mts-400', 'vts-300']);
const loader = new GLTFLoader();
const cache = new Map();
const load = (id) => {
  if (!cache.has(id)) cache.set(id, loader.loadAsync(`/media/models/${id}.glb`));
  return cache.get(id);
};

// light: dark lines on a light fill (for tan panels); ui: false hides the view buttons
function createViewer(mount, { fill = '#181a20', ink = 0xffffff, ui: showUi = true } = {}) {
  if (!document.getElementById('s3d-css')) {
    const st = document.createElement('style'); st.id = 's3d-css'; st.textContent = CSS; document.head.append(st);
  }
  const root = document.createElement('div'); root.className = 's3d';
  const cv = document.createElement('canvas');
  const ui = document.createElement('div'); ui.className = 's3d-ui';
  const annEl = document.createElement('div'); annEl.className = 's3d-ann';
  root.append(cv, annEl, ui); mount.append(root);
  if (!showUi) { ui.style.display = 'none'; annEl.style.display = 'none'; } // no buttons → no dimension / port callouts either

  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(16, 1, 1, 4000);
  const pivot = new THREE.Group(), spin = new THREE.Group(); pivot.add(spin); scene.add(pivot);
  const fillMat = new THREE.MeshBasicMaterial({ color: fill, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const line = new LineMaterial({ color: ink, linewidth: 1.25, transparent: true, opacity: 0.95 });
  let size = 100, current = null, token = 0;
  const lines = [];
  const dimMat = new LineMaterial({ color: 0xef7946, linewidth: 1, transparent: true, opacity: 0.9 });
  let fixed = false; // a flat view (Front/Side/Back/Top) is picked: stay put, no auto-turn
  let dimMM = [], dimSvg = null, dimLab = [];
  let corners = [], anns = [], annOn = false; // {el, kind, a, b?, n?}  (points in the model group's space)

  // Silhouette pass: smooth/rounded surfaces have no hard edges for EdgesGeometry, so their outer contour
  // vanished into the fill. Render the filled model's depth, then draw a line wherever depth breaks
  // (second difference across neighbours — flat or slanted faces stay clean, outlines and overlaps light up).
  const rt = new THREE.WebGLRenderTarget(1, 1, { depthTexture: new THREE.DepthTexture(1, 1) });
  const outMat = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { ink: { value: new THREE.Color(ink) }, tDepth: { value: rt.depthTexture }, px: { value: new THREE.Vector2() }, near: { value: 1 }, far: { value: 100 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform vec3 ink; uniform sampler2D tDepth; uniform vec2 px; uniform float near, far; varying vec2 vUv;
      float lin(vec2 uv){ float z = texture2D(tDepth, uv).x * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
      float edge(vec2 uv){
        float c = lin(uv);
        float l = lin(uv - vec2(px.x, 0.0)), r = lin(uv + vec2(px.x, 0.0)), d = lin(uv - vec2(0.0, px.y)), u = lin(uv + vec2(0.0, px.y));
        return max(abs(l + r - 2.0 * c), abs(u + d - 2.0 * c)) / min(c, far * 0.5);
      }
      void main(){
        float a = smoothstep(0.004, 0.012, edge(vUv));
        if (a < 0.01) discard;
        // a real contour carries on past a few pixels; an isolated speck (a screw pit) doesn't: drop it
        float k = 0.0;
        for (int i = 0; i < 8; i++) { float t = float(i) * 0.7853982; k += step(0.004, edge(vUv + vec2(cos(t), sin(t)) * px * 3.5)); }
        if (k < 1.0) discard;
        gl_FragColor = vec4(ink, a * 0.95);
      }`,
  });
  const outScene = new THREE.Scene(), outCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  outScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), outMat));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let yaw = VIEWS[0][2], pitch = VIEWS[0][3], ty = yaw, tp = pitch, vel = 0, auto = true, drag = null, idle = 0;

  const btns = VIEWS.map(([key, label, a, p]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
    b.setAttribute('aria-pressed', String(key === '3q'));
    b.onclick = () => {
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      ty = a + Math.round((yaw - a) / (2 * Math.PI)) * 2 * Math.PI; tp = p; auto = key === '3q'; annOn = !auto; fixed = !auto; vel = 0; idle = 0;
    };
    ui.append(b); return b;
  });

  root.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.s3d-ui')) return;
    drag = { x: e.clientX, y: e.clientY }; root.setPointerCapture(e.pointerId); auto = false; annOn = false; fixed = false; vel = 0;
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
    R.setSize(w, h, false); line.resolution.set(w, h); dimMat.resolution.set(w, h); cam.aspect = w / h;
    const pr = R.getPixelRatio(); rt.setSize(w * pr, h * pr); outMat.uniforms.px.value.set(0.9 / w, 0.9 / h);
    const d = size / 1.17 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) / Math.min(1, cam.aspect);
    cam.position.set(0, -size * 0.06, d); cam.near = d / 10; cam.far = d * 10; cam.updateProjectionMatrix();
    outMat.uniforms.near.value = cam.near; outMat.uniforms.far.value = cam.far;
  }
  new ResizeObserver(fit).observe(root);

  function build(gltf, id) {
    const m = gltf.scene.clone(true);
    if (FLIP.has(id)) { m.rotation.z = Math.PI; m.updateMatrixWorld(true); }
    const box = new THREE.Box3().setFromObject(m), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
    const g = new THREE.Group(); m.position.sub(c); g.add(m);
    const meshes = []; m.traverse((o) => { if (o.isMesh) meshes.push(o); });
    lines.length = 0;
    m.updateMatrixWorld(true);
    const big = Math.max(s.x, s.y, s.z), sc = new THREE.Vector3();
    const bs = new THREE.Vector3();
    meshes.forEach((o) => {
      // tiny parts (screws) show as stray dots: leave them out
      if (Math.max(...new THREE.Box3().setFromObject(o).getSize(bs).toArray()) < big * 0.02) { o.visible = false; return; }
      o.material = fillMat;
      o.matrixWorld.decompose(new THREE.Vector3(), new THREE.Quaternion(), sc);
      // screw holes / LED pits draw as stray white dots: drop line groups under 2% of the device size
      const pos = dropSpecks(new THREE.EdgesGeometry(o.geometry, 12).attributes.position.array, (big * 0.02) / Math.max(sc.x, sc.y, sc.z));
      if (!pos.length) return;
      const ls = new LineSegments2(new LineSegmentsGeometry().setPositions(pos), line);
      o.add(ls); lines.push(ls);
    });
    // ---- annotations: overall dimensions (orange) + connector names
    annEl.textContent = ''; anns = [];
    const mm = (v) => v * (Math.max(s.x, s.y, s.z) < 2 ? 1000 : 1);
    const hx = s.x / 2, hy = s.y / 2, hz = s.z / 2, gap = Math.max(s.x, s.y, s.z) * 0.12, tk = gap * 0.35;
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    // overall dimensions are drawn flat on screen in place() (straight lines in every view); here just the sizes per axis
    dimMM = [s.x, s.y, s.z].map((v) => Math.round(mm(v)));
    dimSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); dimSvg.setAttribute('class', 'dims'); annEl.append(dimSvg);
    dimLab = [0, 1].map(() => { const el = document.createElement('span'); el.className = 'dim'; annEl.append(el); return el; });
    corners = [-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [-1, 1].map((k) => V(i * hx, j * hy, k * hz))));
    g.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), seen = [];
    m.traverse((o) => {
      const hit = !SKIP.test(o.name) && PORTS.find(([re]) => re.test(o.name)); if (!hit) return;
      if (o.parent && PORTS.some(([re]) => re.test(o.parent.name))) return; // label the assembly, not its sub-parts
      const bb = new THREE.Box3().setFromObject(o); if (bb.isEmpty()) return;
      const c = bb.getCenter(new THREE.Vector3()).applyMatrix4(inv);
      if (seen.some((p) => p.label === hit[1] && p.c.distanceTo(c) < size * 0.05)) return; seen.push({ label: hit[1], c });
      // the axis the connector sticks out along most, relative to the body's half-size (connectors protrude, so they read > 1)
      const r = [c.x / hx, c.y / hy, c.z / hz], i = [0, 1, 2].sort((p, q) => Math.abs(r[q]) - Math.abs(r[p]))[0];
      const f = V(0, 0, 0); f.setComponent(i, Math.sign(r[i]) || 1);
      const el = document.createElement('span'); el.className = 'port'; el.innerHTML = `<b>${hit[1]}</b>`; annEl.append(el);
      anns.push({ el, kind: 'port', a: c, n: f });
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

  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _n = new THREE.Vector3(), _cd = new THREE.Vector3();
  const scr = (v) => { v.project(cam); return [(v.x + 1) / 2 * root.clientWidth, (1 - v.y) / 2 * root.clientHeight]; };
  function place() {
    if (!current) return;
    const k = annOn ? Math.max(0, 1 - (Math.abs(ty - yaw) + Math.abs(tp - pitch)) * 4) : 0;
    dimMat.opacity = 0.9 * k;
    current.updateMatrixWorld(true); const M = current.matrixWorld; cam.getWorldDirection(_cd);
    anns.forEach((t) => {
      let x, y, o;
      if (t.kind === 'dim') {
        const [ax, ay] = scr(_a.copy(t.a).applyMatrix4(M)), [bx, by] = scr(_b.copy(t.b).applyMatrix4(M));
        x = (ax + bx) / 2; y = (ay + by) / 2; o = Math.min(1, Math.max(0, (Math.hypot(bx - ax, by - ay) - 40) / 40));
        t.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
      } else {
        _n.copy(t.n).transformDirection(M); o = Math.min(1, Math.max(0, (-_n.dot(_cd) + 0.2) / 0.25)); // facing the viewer or seen edge-on (e.g. from the top); hidden only when on the far side
        [x, y] = scr(_a.copy(t.a).applyMatrix4(M));
        t.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; t.x = x; t.y = y; t.w = t.el.offsetWidth;
      }
      t.el.style.opacity = (o * k).toFixed(2); t.on = o * k > 0.05; if (t.line) t.line.visible = t.on;
    });
    // dimensions: the screen box of the model's bounding box; horizontal one below, vertical one to the right
    if (dimSvg) {
      const P = corners.map((c) => scr(_a.copy(c).applyMatrix4(M))), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      // which model axis runs across / up the screen
      const o0 = scr(_a.set(0, 0, 0).applyMatrix4(M)), ax = [0, 1, 2].map((i) => { const v = [0, 0, 0]; v[i] = size; const q = scr(_b.set(...v).applyMatrix4(M)); return [Math.abs(q[0] - o0[0]), Math.abs(q[1] - o0[1])]; });
      const hA = [0, 1, 2].sort((p, q) => ax[q][0] - ax[p][0])[0], vA = [0, 1, 2].filter((i) => i !== hA).sort((p, q) => ax[q][1] - ax[p][1])[0];
      const G = 34, u = 10, t = 6, by = y1 + G, rx = x1 + G;
      dimSvg.innerHTML = `<path d="M${x0} ${by - u}V${by + t}M${x1} ${by - u}V${by + t}M${x0} ${by}H${x1}M${rx - u} ${y0}H${rx + t}M${rx - u} ${y1}H${rx + t}M${rx} ${y0}V${y1}"/>`; // short end ticks, clear of the model
      dimSvg.style.opacity = k.toFixed(2);
      dimLab[0].textContent = `${dimMM[hA]} mm`; dimLab[0].style.transform = `translate(${(x0 + x1) / 2}px,${by}px) translate(-50%,-50%)`;
      dimLab[1].textContent = `${dimMM[vA]} mm`; dimLab[1].style.transform = `translate(${rx}px,${(y0 + y1) / 2}px) translate(-50%,-50%)`;
      dimLab.forEach((el) => (el.style.opacity = k.toFixed(2)));
    }
    // stack port labels that would overlap: nearer-left ones stay low, the next one steps up a level
    const ps = anns.filter((t) => t.kind === 'port' && t.on).sort((p, q) => p.x - q.x), ends = [];
    // labels sit in a row just above the drawing (stepping up when they'd overlap), leaders drop to the connector
    const top = Math.min(...corners.map((c) => scr(_a.copy(c).applyMatrix4(M))[1])) - 18;
    ps.forEach((t) => { let lv = 0; while (ends[lv] !== undefined && ends[lv] > t.x - t.w / 2 - 10) lv++; ends[lv] = t.x + t.w / 2;
      t.el.style.setProperty('--h', Math.max(18, t.y - (top - lv * 20)) + 'px'); });
  }
  let last = performance.now(), vis = true;
  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(root);
  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (!vis || !current) return;
    if (!drag) {
      if (Math.abs(vel) > 1e-4) { ty += vel; vel *= 0.94; } else if (!auto && !fixed && (idle += dt) > 4 && tp < 1) auto = true;
      if (auto && !reduce) ty += dt * 0.2;
    }
    yaw += (ty - yaw) * (drag ? 0.35 : 0.06); pitch += (tp - pitch) * 0.06;
    spin.rotation.y = yaw; pivot.rotation.x = pitch;
    lines.forEach((l) => (l.visible = false));
    R.setRenderTarget(rt); R.render(scene, cam); R.setRenderTarget(null);
    lines.forEach((l) => (l.visible = true)); anns.forEach((t) => t.line && (t.line.visible = !!t.on));
    R.render(scene, cam);
    place();
    R.autoClear = false; R.render(outScene, outCam); R.autoClear = true;
  }
  requestAnimationFrame(frame);
  return { setDrawing };
}

document.querySelectorAll('[data-cd-mount]').forEach((mount) => {
  const light = mount.dataset.cdTheme === 'light';
  const viewer = createViewer(mount, light ? { fill: '#e6e0d8', ink: 0x1b1b1b, ui: mount.dataset.cdUi !== 'off' } : { ui: mount.dataset.cdUi !== 'off' });
  mount.cdViewer = viewer;
  if (mount.dataset.cdInitial) viewer.setDrawing(mount.dataset.cdInitial);
});

// Edge segments that form a small closed group (a screw hole, an LED pit) read as stray dots: keep only groups at least `min` across (local units).
function dropSpecks(a, min) {
  const n = a.length / 6, key = new Map(), par = [];
  const find = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
  const id = (o) => { const k = `${a[o].toFixed(4)},${a[o + 1].toFixed(4)},${a[o + 2].toFixed(4)}`; let v = key.get(k); if (v === undefined) { v = key.size; key.set(k, v); par[v] = v; } return v; };
  const ends = []; for (let i = 0; i < n; i++) { const p = id(i * 6), q = id(i * 6 + 3); ends.push(p); par[find(p)] = find(q); }
  const box = new Map();
  for (let i = 0; i < n; i++) { const r = find(ends[i]); let b = box.get(r); if (!b) box.set(r, (b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9])); for (const o of [i * 6, i * 6 + 3]) for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], a[o + k]); b[k + 3] = Math.max(b[k + 3], a[o + k]); } }
  // drop a group when it's small, or when it's a narrow short tube (a screw hole runs into the depth and reads as a dot from the front)
  const keep = (b) => { const d = [b[3] - b[0], b[4] - b[1], b[5] - b[2]].sort((x, y) => x - y); return d[2] >= min && !(d[1] < min && d[2] < min * 7.5); };
  const out = []; for (let i = 0; i < n; i++) { if (keep(box.get(find(ends[i])))) for (let k = 0; k < 6; k++) out.push(a[i * 6 + k]); }
  return new Float32Array(out);
}
