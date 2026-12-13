/* Commcrete technical drawing viewer — Three.js r170
   createViewer(el, {drawings, ...options}) → { setDrawing, setView, setRotation, setHidden, addFile, destroy }
   A drawing is one of:
     { id, name, build(api) }                                  (drawn in code, see products/stardust.js)
     { id, name, model:'models/x.obj'|'.glb'|'.stl', rotate:[x,y,z] deg, scale, threshold }  (loaded 3D file)
     { id, name, views:'views/x.json' }                         (traced front/side/top line art,
                                                                   see tools/pdf-to-views.py)
   'models/...' and 'views/...' paths are resolved relative to this folder, not the page.
   Units are millimetres. Dimensions are generated from the bounding box unless the drawing adds its own. */
import * as THREE from 'three';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';
import {CSS2DRenderer, CSS2DObject} from 'three/addons/renderers/CSS2DRenderer.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z), V2 = (x, y) => new THREE.Vector2(x, y);
export const VIEWS = ['front', 'side', 'top'];
const resolve = path => new URL(path, import.meta.url).href;
const QV = [new THREE.Euler(0, 0, 0), new THREE.Euler(0, -Math.PI / 2, 0), new THREE.Euler(Math.PI / 2, 0, 0)]
  .map(e => new THREE.Quaternion().setFromEuler(e));
const cl = THREE.MathUtils.clamp, sm = t => t * t * (3 - 2 * t);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const CSS = `
.cd-viewer{position:relative;overflow:hidden;font-family:var(--cd-font);color:var(--cd-ink)}
.cd-viewer canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.cd-labels{position:absolute;inset:0;pointer-events:none}
.cd-dim{font:500 13px/1 var(--cd-font);color:var(--cd-acc);background:var(--cd-fill);padding:2px 5px;white-space:nowrap;font-variant-numeric:tabular-nums}
.cd-co{font:400 13px/1.2 var(--cd-font);color:var(--cd-ink);background:var(--cd-fill);padding:2px 5px;white-space:nowrap}
.cd-ui{position:absolute;left:0;right:0;bottom:18px;display:flex;justify-content:center;align-items:center;gap:6px;flex-wrap:wrap;padding:0 16px}
.cd-ui button{font:500 13px var(--cd-font);color:rgba(255,255,255,.62);background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:4px;height:34px;padding:0 14px;cursor:pointer}
.cd-ui button[aria-pressed=true]{color:#1b1b1b;background:var(--cd-acc);border-color:var(--cd-acc)}
.cd-ui button:focus-visible,.cd-ui input:focus-visible{outline:2px solid var(--cd-acc);outline-offset:2px}
.cd-ui label{display:flex;align-items:center;gap:8px;margin-left:12px;font-size:13px;color:rgba(255,255,255,.62)}
.cd-ui input{width:140px;accent-color:var(--cd-acc);cursor:pointer}
.cd-msg{position:absolute;inset:0;display:grid;place-items:center;font-size:14px;color:rgba(255,255,255,.5);pointer-events:none}
@media(max-width:560px){.cd-ui label{margin-left:0}.cd-ui input{width:110px}}`;

async function parseModel(buf, ext) {
  if (ext === 'obj') return new OBJLoader().parse(new TextDecoder().decode(buf));
  if (ext === 'stl') return new THREE.Mesh(new STLLoader().parse(buf));
  if (ext === 'glb' || ext === 'gltf') return (await new GLTFLoader().parseAsync(buf, '')).scene;
  throw new Error('Unsupported file type: ' + ext);
}

export function createViewer(root, {
  drawings = [], ink = '#ffffff', acc = '#e3824f', fill = '#2b2b2b', font = '"Space Grotesk",system-ui,sans-serif',
  ui = true, dims = false, rotate = false, hidden = true, lineWidth = 1.2, onChange = () => {}
} = {}) {
  if (!document.getElementById('cd-css')) { const s = document.createElement('style'); s.id = 'cd-css'; s.textContent = CSS; document.head.append(s); }
  root.classList.add('cd-viewer');
  root.style.setProperty('--cd-ink', ink); root.style.setProperty('--cd-acc', acc);
  root.style.setProperty('--cd-fill', fill); root.style.setProperty('--cd-font', font);
  const C = {ink: new THREE.Color(ink), acc: new THREE.Color(acc), fill: new THREE.Color(fill)};

  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  root.append(renderer.domElement);
  const labEl = document.createElement('div'); labEl.className = 'cd-labels'; root.append(labEl);
  const lab = new CSS2DRenderer({element: labEl});
  const msg = document.createElement('div'); msg.className = 'cd-msg'; root.append(msg);
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1e4, 1e4);
  cam.position.z = 5000;
  const pivot = new THREE.Group(); scene.add(pivot);

  // body fill hides what is behind it (canvas stays transparent around the drawing)
  const fillMat = new THREE.MeshBasicMaterial({color: C.fill, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1});
  const U = {w: {value: .15}, c: {value: C.ink}};
  const hullMat = new THREE.ShaderMaterial({uniforms: {uW: U.w, uC: U.c}, side: THREE.BackSide,
    vertexShader: 'uniform float uW;void main(){vec3 p=position+normal*uW;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: 'uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.);\n#include <colorspace_fragment>\n}'});
  const visMat = new LineMaterial({color: C.ink, linewidth: lineWidth});
  const hidMat = new LineMaterial({color: C.ink, linewidth: 1, dashed: true, dashSize: 1.4, gapSize: 1.1, transparent: true, opacity: 0, depthFunc: THREE.GreaterDepth, depthWrite: false});
  const mats = new Set([visMat, hidMat]);

  const S = {view: 0, vv: 0, yaw: 0, yawS: 0, hidden, t0: performance.now(), fh: 175, W: 1, H: 1, id: null, token: 0};
  let cur = null;

  // ---------- one drawing
  function makeDrawing() {
    const inner = new THREE.Group(), P = [], own = {front: 0, side: 0, top: 0}, dg = {};
    VIEWS.forEach(v => { const g = new THREE.Group(); g.userData.mat = new LineMaterial({color: C.acc, linewidth: 1, transparent: true, opacity: 0}); mats.add(g.userData.mat); g.visible = false; dg[v] = g; inner.add(g); });
    const seg = (a, b) => P.push(a.x, a.y, a.z, b.x, b.y, b.z);
    const loop = pts => { for (let i = 0; i < pts.length; i++) seg(pts[i], pts[(i + 1) % pts.length]); };
    const around = (c, u, v, pts) => pts.map(([a, b]) => c.clone().addScaledVector(u, a).addScaledVector(v, b));
    const label = (cls, text, pos, g) => { const el = document.createElement('div'); el.className = cls; el.textContent = text; const o = new CSS2DObject(el); o.position.copy(pos); g.add(o); };
    const lines = (arr, g) => g.add(new LineSegments2(new LineSegmentsGeometry().setPositions(arr), g.userData.mat));
    const api = {
      THREE, V3, V2, seg, loop,
      rect: (c, u, v, w, h) => loop(around(c, u, v, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]])),
      circ: (c, u, v, r, n = 36) => loop(around(c, u, v, [...Array(n)].map((_, i) => [Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r]))),
      fill: geo => inner.add(new THREE.Mesh(geo, fillMat)),
      solid(geo, {edges = true, outline = true, threshold = 22} = {}) {
        inner.add(new THREE.Mesh(geo, fillMat));
        if (edges) for (const v of new THREE.EdgesGeometry(geo, threshold).attributes.position.array) P.push(v);
        if (outline) {
          const h = new THREE.BufferGeometry(); h.setAttribute('position', geo.attributes.position.clone());
          if (geo.index) h.setIndex(geo.index.clone());
          const hm = mergeVertices(h); hm.computeVertexNormals(); inner.add(new THREE.Mesh(hm, hullMat));
        }
      },
      cyl(r, h, y, x, z, n = 40) { const g = new THREE.CylinderGeometry(r, r, h, n); g.translate(x, y + h / 2, z); api.solid(g); },
      box(w, h, d, x, y, z) { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); api.solid(g); },
      // dimension between p1,p2; the dimension line sits at coordinate s along offset direction d
      dim(view, p1, p2, d, s, text) {
        own[view]++; const a = p1.clone().addScaledVector(d, s - p1.dot(d)), b = p2.clone().addScaledVector(d, s - p2.dot(d));
        const L = [], sg = (u, v) => L.push(u.x, u.y, u.z, v.x, v.y, v.z), k = S.unit;
        sg(p1.clone().addScaledVector(d, 1.5 * k), a.clone().addScaledVector(d, 2 * k));
        sg(p2.clone().addScaledVector(d, 1.5 * k), b.clone().addScaledVector(d, 2 * k));
        sg(a, b); const u = b.clone().sub(a).normalize();
        for (const [o, s2] of [[a, 1], [b, -1]]) for (const sd of [1, -1]) sg(o, o.clone().addScaledVector(u, 2.6 * k * s2).addScaledVector(d, .9 * k * sd));
        lines(L, dg[view]); label('cd-dim', text, a.clone().add(b).multiplyScalar(.5), dg[view]);
      },
      callout(view, from, to, text) { own[view]++; lines([from.x, from.y, from.z, to.x, to.y, to.z], dg[view]); label('cd-co', text, to, dg[view]); }
    };
    return {inner, P, dg, own, api};
  }

  // ---------- a drawing traced from a PDF sheet: 3 independent flat views, no shared 3D shape
  function makeFlatDrawing(views) {
    const inner = new THREE.Group(), viewGroups = {};
    let fh = 1;
    for (const v of VIEWS) {
      const g = new THREE.Group(); g.visible = false; inner.add(g); viewGroups[v] = g;
      const quads = views[v]; if (!quads || !quads.length) continue;
      const arr = [];
      for (let i = 0; i < quads.length; i += 4) arr.push(quads[i], quads[i + 1], 0, quads[i + 2], quads[i + 3], 0);
      const lg = new LineSegmentsGeometry().setPositions(arr);
      g.add(new LineSegments2(lg, visMat));
      for (let i = 0; i < arr.length; i += 3) fh = Math.max(fh, Math.abs(arr[i]) * 2, Math.abs(arr[i + 1]) * 2);
    }
    return {inner, viewGroups, flat: true, fh};
  }

  function addObject(api, obj, def) {
    const wrap = new THREE.Group(); wrap.add(obj);
    const r = def.rotate || [0, 0, 0]; wrap.rotation.set(...r.map(THREE.MathUtils.degToRad)); wrap.scale.setScalar(def.scale || 1);
    wrap.updateMatrixWorld(true);
    obj.traverse(m => {
      if (!m.isMesh) return;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', m.geometry.attributes.position.clone());
      if (m.geometry.index) g.setIndex(m.geometry.index.clone());
      g.applyMatrix4(m.matrixWorld); api.solid(g, {threshold: def.threshold ?? 30});
    });
  }

  function finish(d, def) {
    const box = new THREE.Box3();
    d.inner.traverse(o => { if (o.isMesh && o.material === fillMat) box.expandByObject(o); });
    const c = box.getCenter(V3()), sz = box.getSize(V3()), mx = Math.max(sz.x, sz.y, sz.z), k = mx * .085, dec = def.decimals ?? 2;
    const f = v => v.toFixed(dec), {min: n, max: x} = box;
    if (dims && def.autoDims !== false) {
      if (!d.own.front) { d.api.dim('front', V3(n.x, n.y, x.z), V3(x.x, n.y, x.z), V3(0, -1, 0), -n.y + k, f(sz.x)); d.api.dim('front', V3(n.x, n.y, x.z), V3(n.x, x.y, x.z), V3(-1, 0, 0), -n.x + k, f(sz.y)); }
      if (!d.own.side) { d.api.dim('side', V3(x.x, n.y, n.z), V3(x.x, x.y, n.z), V3(0, 0, -1), -n.z + k, f(sz.y)); d.api.dim('side', V3(x.x, n.y, x.z), V3(x.x, n.y, n.z), V3(0, -1, 0), -n.y + k, f(sz.z)); }
      if (!d.own.top) { d.api.dim('top', V3(n.x, x.y, n.z), V3(x.x, x.y, n.z), V3(0, 0, -1), -n.z + k, f(sz.x)); d.api.dim('top', V3(x.x, x.y, x.z), V3(x.x, x.y, n.z), V3(1, 0, 0), x.x + k, f(sz.z)); }
    }
    d.inner.position.copy(c).negate();
    d.lg = new LineSegmentsGeometry().setPositions(d.P); d.total = d.P.length / 6;
    const vis = new LineSegments2(d.lg, visMat), hid = new LineSegments2(d.lg, hidMat);
    hid.computeLineDistances(); hid.renderOrder = 2; d.hid = hid; d.inner.add(vis, hid);
    hidMat.dashSize = mx * .013; hidMat.gapSize = mx * .01;
    S.fh = (mx + (dims ? 4 * k : 0)) * (dims ? 1.0 : 1.08);
    return d;
  }

  function dispose(d) {
    d.inner.traverse(o => { if (o.isCSS2DObject) o.element.remove(); if (o.geometry) o.geometry.dispose(); });
    if (d.dg) VIEWS.forEach(v => { mats.delete(d.dg[v].userData.mat); d.dg[v].userData.mat.dispose(); });
    pivot.remove(d.inner);
  }

  async function setDrawing(id) {
    const def = drawings.find(x => x.id === id); if (!def) return;
    const tk = ++S.token; S.id = id; msg.textContent = ''; emit();
    if (!def.build && !def.model && !def.object && !def.views) { if (cur) { dispose(cur); cur = null; } msg.textContent = def.empty || 'Drawing coming soon'; return; }
    try {
      if (def.views) {
        msg.textContent = 'Loading…';
        const views = typeof def.views === 'string' ? await (await fetch(resolve(def.views))).json() : def.views;
        if (tk !== S.token) return;
        if (cur) dispose(cur);
        cur = makeFlatDrawing(views); pivot.add(cur.inner); msg.textContent = '';
        S.fh = cur.fh * 1.1; S.t0 = performance.now(); size();
        return;
      }
      // dimension sizes scale with the part: estimate before building
      S.unit = def.unit ?? 1;
      const d = makeDrawing();
      if (!dims) { d.api.dim = () => {}; d.api.callout = () => {}; }
      if (def.build) await def.build(d.api);
      else {
        const obj = def.object || (msg.textContent = 'Loading…', await parseModel(await (await fetch(resolve(def.model))).arrayBuffer(), def.model.split('.').pop().toLowerCase()));
        if (!def.unit) { const b = new THREE.Box3().setFromObject(obj), s = b.getSize(V3()); S.unit = Math.max(s.x, s.y, s.z) * (def.scale || 1) / 100; }
        addObject(d.api, obj, def);
      }
      if (tk !== S.token) return;
      if (cur) dispose(cur);
      cur = finish(d, def); pivot.add(cur.inner); msg.textContent = '';
      S.t0 = performance.now(); size();
    } catch (e) { if (tk === S.token) msg.textContent = 'Could not load this drawing'; console.error(e); }
  }

  async function addFile(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    const object = await parseModel(await file.arrayBuffer(), ext);
    const id = 'file:' + file.name;
    drawings = drawings.filter(x => x.id !== id).concat({id, name: file.name.replace(/\.\w+$/, ''), object});
    await setDrawing(id); return id;
  }

  // ---------- controls
  let uiEl;
  if (ui) {
    uiEl = document.createElement('div'); uiEl.className = 'cd-ui';
    uiEl.innerHTML = VIEWS.map((v, i) => `<button type="button" data-v="${i}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('') +
      (rotate ? '<label>Rotate <input type="range" min="-180" max="180" value="0" aria-label="Rotate drawing"></label>' : '');
    uiEl.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) setView(+b.dataset.v); });
    const r = uiEl.querySelector('input'); if (r) r.oninput = () => setRotation(+r.value); if (r) r.ondblclick = () => { r.value = 0; setRotation(0); };
    root.append(uiEl);
  }
  function emit() {
    uiEl?.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === S.view));
    onChange({drawing: S.id, view: VIEWS[S.view]});
  }
  function setView(v, instant) { const i = typeof v === 'number' ? v : VIEWS.indexOf(String(v).toLowerCase()); if (i < 0) return; S.view = i; if (instant) S.vv = i; emit(); }
  function setRotation(deg) { S.yaw = THREE.MathUtils.degToRad(deg); const r = uiEl?.querySelector('input'); if (r && +r.value !== deg) r.value = deg; }
  function setHidden(b) { S.hidden = !!b; }

  // ---------- size + loop
  function size() {
    S.W = root.clientWidth || 1; S.H = root.clientHeight || 1;
    renderer.setSize(S.W, S.H, false); lab.setSize(S.W, S.H);
    const a = S.W / S.H, fh = Math.max(S.fh, S.fh * 1.05 / a) * (ui ? 1.03 : 1);
    cam.top = fh / 2; cam.bottom = -fh / 2; cam.left = -fh * a / 2; cam.right = fh * a / 2;
    cam.position.y = ui ? -fh * .04 : 0; cam.updateProjectionMatrix();
    for (const m of mats) m.resolution.set(S.W, S.H);
    U.w.value = .8 / (S.H / fh);
  }
  const ro = new ResizeObserver(size); ro.observe(root); size();

  const q = new THREE.Quaternion(), qy = new THREE.Quaternion(), Y = V3(0, 1, 0);
  let raf;
  function frame(now) {
    S.vv += (S.view - S.vv) * (reduce ? 1 : .085); if (Math.abs(S.view - S.vv) < 1e-4) S.vv = S.view;
    const i = Math.min(Math.floor(S.vv), VIEWS.length - 2), t = sm(S.vv - i), v = i + t;
    if (cur?.flat) {
      pivot.quaternion.identity();
      VIEWS.forEach((name, j) => { cur.viewGroups[name].visible = cl(1 - Math.abs(v - j) * 2.6, 0, 1) > .01; });
    } else {
      q.slerpQuaternions(QV[i], QV[i + 1], t);
      S.yawS += (S.yaw - S.yawS) * (reduce ? 1 : .15); qy.setFromAxisAngle(Y, S.yawS);
      pivot.quaternion.copy(qy).premultiply(q);
      if (cur) {
        const k = reduce ? 1 : cl((now - S.t0) / 1800, 0, 1);
        cur.lg.instanceCount = Math.ceil(cur.total * sm(k));
        hidMat.opacity = (S.hidden ? .28 : 0) * k; cur.hid.visible = hidMat.opacity > .01;
        VIEWS.forEach((name, j) => {
          const g = cur.dg[name], o = cl(1 - Math.abs(v - j) * 2.6, 0, 1) * k; g.visible = o > .01; g.userData.mat.opacity = o;
          g.children.forEach(c => { if (c.isCSS2DObject) c.element.style.opacity = o; });
        });
      }
    }
    renderer.render(scene, cam); lab.render(scene, cam);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  function destroy() { cancelAnimationFrame(raf); ro.disconnect(); if (cur) dispose(cur); renderer.dispose(); root.replaceChildren(); }
  emit();
  return {setDrawing, setView, setRotation, setHidden, addFile, destroy, get drawings() { return drawings; }};
}
