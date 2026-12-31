// Every Commcrete product as a realistic 3D model (materials + printed graphics), plus a matching
// line-drawing version. Handhelds come from ../bittel/devices.js; the rest are built here from the STEP
// exports in /media/models. All models are scaled to the same size (largest side = 100) and face +Z.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { buildDevice, M as HM } from '../bittel/devices.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const loader = new GLTFLoader(), cache = {};
const load = (id) => (cache[id] ??= loader.loadAsync(`/media/models/${id}.glb`).then((g) => {
  // STEP exports carry no normals: smooth within 35°, hard edges beyond (done once per file)
  g.scene.traverse((o) => { if (o.isMesh && !o.geometry.attributes.normal) o.geometry = toCreasedNormals(o.geometry, THREE.MathUtils.degToRad(35)); if (o.isMesh) boxUV(o.geometry); });
  return g;
}));
// Box-projected UVs (in model millimetres / 20) for meshes that have none — lets a tiling grain map wrap the body.
export function boxUV(geo) {
  if (geo.attributes.uv) return;
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2), S = 1 / 20;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const [u, v] = ax >= ay && ax >= az ? [p.getY(i), p.getZ(i)] : ay >= az ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)];
    uv[i * 2] = u * S; uv[i * 2 + 1] = v * S;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}
// Fine powder-coat / bead-blast grain, used as a bump map on painted and cast bodies.
export const grain = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), d = x.createImageData(512, 512);
  for (let i = 0; i < d.data.length; i += 4) { const v = 110 + Math.random() * 60; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); x.filter = 'blur(0.6px)'; x.drawImage(c, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})();
const nameOf = (o) => (o.name && !/^(part|mesh|Mesh)/i.test(o.name) ? o.name : o.parent?.name || '');

// ---------- materials ----------
const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.6, metalness: 0, clearcoat: 0.12, clearcoatRoughness: 0.6, ...o });
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });
export const M = {
  tan: phys(0xa39780, { roughness: 0.82, clearcoat: 0 }),          // desert powder coat (VTS, SD-200)
  navy: phys(0x4b5563, { roughness: 0.75, clearcoat: 0.05 }),      // marine grey-blue (MTS)
  graphite: phys(0x3a3b3e, { roughness: 0.7, clearcoat: 0.05 }),   // avionics dark grey (ATS)
  black: phys(0x1d1e20, { roughness: 0.7 }),
  alu: phys(0xbfc3c6, { roughness: 0.62, metalness: 0.55, clearcoat: 0 }), // bead-blasted aluminium (AFE): matte, not shiny
  rack: phys(0x4a4743, { roughness: 0.55, metalness: 0.45 }),       // SD-301 front panel
  rackCover: phys(0x3a3936, { roughness: 0.6, metalness: 0.4 }),
  nickel: std(0x9fa3a7, { roughness: 0.16, metalness: 1, envMapIntensity: 1.5 }), // N-type / TNC / SMA bodies
  brass: std(0xc39a52, { roughness: 0.2, metalness: 1, envMapIntensity: 1.4 }),
  gold: std(0xd4a64a, { roughness: 0.25, metalness: 1 }),
  screw: std(0x55585c, { roughness: 0.3, metalness: 1, envMapIntensity: 1.3 }),
  steel: std(0x9a9ea2, { roughness: 0.2, metalness: 1, envMapIntensity: 1.4 }),
  rubber: std(0x0c0c0c, { roughness: 0.92 }),
  dark: std(0x141415, { roughness: 0.7 }),
  pipe: new THREE.MeshPhysicalMaterial({ color: 0xe8f0f2, roughness: 0.2, transmission: 0.6, thickness: 1 }),
};
const common = (n) =>
  /screw|washer|nut.style|hex.nut/i.test(n) ? 'screw'
  : /o.ring/i.test(n) ? 'rubber'
  : /light.(guide|pipe)/i.test(n) ? 'pipe'
  : /N.type|TNC|SMA|limiter|Adapter|tvs07|759d|RJ.45/i.test(n) ? 'nickel'
  : /switch|7101/i.test(n) ? 'steel'
  : /usb.cover/i.test(n) ? 'rubber'
  : null;
const HIDE = /PCA|BOARD|R0402|RESC|C0402|CMP-|Download_STEP/i;

// ---------- printed graphics ----------
const font = (w, s) => `${w} ${s}px 'Space Grotesk', Arial, sans-serif`;
function wordmark(x, cx, y, size, color) {
  x.font = font(500, size); x.textAlign = 'center'; x.fillStyle = color; x.fillText('commcrete', cx, y);
  const w = x.measureText('commcrete').width, cw = x.measureText('c').width;
  x.fillStyle = '#ef5a24'; x.beginPath(); x.arc(cx - w / 2 + cw * 0.78, y - size * 0.47, size * 0.085, 0, Math.PI * 2); x.fill();
}
const rrect = (x, W, H, r, fill) => { x.fillStyle = fill; x.beginPath(); x.roundRect(0, 0, W, H, r); x.fill(); };
// Flipper box front label: black plate with FLIPPER / model / commcrete
const flipperPlate = (model) => ({ W: 1024, H: 680, draw: (x, W, H) => {
  rrect(x, W, H, 48, '#0c0c0d');
  x.fillStyle = '#ecebe8'; x.textAlign = 'center'; x.font = font(700, 104); x.fillText('FLIPPER', W / 2, 225);
  x.font = font(600, 60); x.fillText(model, W / 2, 335); wordmark(x, W / 2, 530, 160, '#ecebe8');
} });
// connector legend strip on the right of the Flipper boxes
const legend = (items) => ({ W: 220, H: 1400, draw: (x, W, H) => {
  rrect(x, W, H, 60, '#0c0c0d'); x.fillStyle = '#ecebe8'; x.font = font(500, 52); x.textAlign = 'center';
  items.forEach(([t, y]) => { x.save(); x.translate(W / 2 + 14, y * H); x.rotate(-Math.PI / 2); t.split('\n').forEach((l, i, a) => x.fillText(l, 0, (i - (a.length - 1) / 2) * 58)); x.restore(); });
} });
const FULL_LEGEND = legend([['DC\nPower', 0.12], ['On/Off\n⏻', 0.37], ['Antenna\nOut', 0.63], ['Radio\nIn', 0.87]]);
const NO_SWITCH_LEGEND = legend([['Antenna\nOut', 0.38], ['Radio\nIn', 0.8]]);
const ats502Plate = { W: 1024, H: 900, draw: (x, W, H) => {
  rrect(x, W, H, 40, '#0c0c0d'); x.fillStyle = '#ecebe8'; x.textAlign = 'center';
  x.font = font(700, 96); x.fillText('FLIPPER', W / 2, 220); x.font = font(600, 58); x.fillText('FE-300', W / 2, 330);
  wordmark(x, W / 2, 540, 150, '#ecebe8');
  x.fillStyle = '#ecebe8'; x.fillRect(40, 730, W - 80, 4); x.font = font(500, 56); x.textAlign = 'left'; x.fillText('Flipper', 50, 820); x.textAlign = 'right'; x.fillText('Antenna', W - 50, 820);
} };
const stardustTop = (model) => ({ W: 1024, H: 420, draw: (x, W) => {
  wordmark(x, W / 2, 190, 170, '#2a2824'); x.fillStyle = '#4a463e'; x.font = font(600, 120); x.textAlign = 'center'; x.fillText(model, W / 2, 360);
} });
// AFE: black C + orange dot printed on the round boss of the heatsink (the boss itself stays metal)
const afeLogo = { W: 512, H: 512, rough: 0.85, draw: (x, W) => {
  x.strokeStyle = '#151517'; x.lineWidth = 78; x.lineCap = 'butt'; x.beginPath(); x.arc(W / 2, W / 2, 150, Math.PI * 0.3, Math.PI * 1.7); x.stroke();
  x.fillStyle = '#ef5a24'; x.beginPath(); x.arc(W / 2 + 128, W / 2 - 118, 34, 0, Math.PI * 2); x.fill();
} };
const rackPanel = { W: 4096, H: 385, draw: (x, CW, CH) => { // SD-301 front printing, laid out on the 979×92 px reference
  const k = CW / 979, ink = '#d9d9d6', f = (w, px) => font(w, px * k), X = (v) => v * k, Y = (v) => v * CH / 92;
  x.fillStyle = ink; x.textAlign = 'left'; x.font = f(500, 22); x.fillText('commcrete', X(131), Y(31));
  const cw = x.measureText('c').width; x.fillStyle = '#ef5a24'; x.beginPath(); x.arc(X(131) + cw * 0.78, Y(31) - 22 * k * 0.47, 22 * k * 0.085, 0, Math.PI * 2); x.fill();
  x.fillStyle = ink; x.font = f(600, 15.5); x.fillText('STARDUST', X(131), Y(54)); x.font = f(600, 14); x.fillText('SD-301', X(131), Y(77));
  x.strokeStyle = ink; x.lineWidth = 2 * k;
  const bracket = (l, r, t, b, label) => {
    x.font = f(600, 10.5); const tw = x.measureText(label).width, mid = (l + r) / 2;
    x.beginPath(); x.moveTo(X(mid) - tw / 2 - 6 * k, Y(b)); x.lineTo(X(l), Y(b)); x.lineTo(X(l), Y(t)); x.lineTo(X(r), Y(t)); x.lineTo(X(r), Y(b)); x.lineTo(X(mid) + tw / 2 + 6 * k, Y(b)); x.stroke();
    x.textAlign = 'center'; x.fillText(label, X(mid), Y(b) + 4 * k); x.textAlign = 'left';
  };
  [[290, 'SD 1'], [422, 'SD 2'], [554, 'SD 3']].forEach(([l, lab]) => {
    bracket(l, l + 125, 14, 77, lab);
    x.font = f(600, 8); x.fillText('RX/TX', X(l + 90), Y(33)); x.fillText('COM', X(l + 92), Y(65)); x.fillText('CH', X(l + 5), Y(49));
  });
  bracket(705, 759, 14, 77, 'NET'); bracket(786, 841, 14, 77, 'PWR');
} };

// ---------- the catalogue ----------
// decals: [graphic, cx, cy, width] — centre and width as fractions of the model's front bounding box
const flipperBox = (body, model, legendG, extra = {}, at = [0.41, 0.5, 0.5], lx = 0.8) => ({
  family: 'Flipper', mat: (n) => common(n) ?? (/vehicle.body|bottom.plate/i.test(n) ? body : /^part/i.test(n) || !n ? 'black' : body), ...extra,
  decals: [[flipperPlate(model), ...at], ...(legendG ? [[legendG, lx, 0.5, 0.07]] : [])],
});
export const MODELS = [
  { id: 'bittel-civ', name: 'BT-100', sub: 'Bittel · civilian', hand: true },
  { id: 'bittel-mil', name: 'BT-100', sub: 'Bittel · military', hand: true },
  { id: 'stardust', name: 'SD-100', sub: 'Stardust · civilian', hand: true },
  { id: 'stardust-mil', name: 'SD-100', sub: 'Stardust · military', hand: true },
  { id: 'flipper', name: 'HTS-100', sub: 'Flipper · civilian', hand: true },
  { id: 'flipper-mil', name: 'HTS-100', sub: 'Flipper · military', hand: true },
  { id: 'sd-200', top: true, name: 'SD-200', sub: 'Stardust · vehicle', family: 'Stardust', mat: (n) => common(n) ?? (/Base|Cover/i.test(n) ? 'tan' : /button/i.test(n) ? 'graphite' : 'tan'), decals: [[stardustTop('Stardust'), 0.5, 0.55, 0.5]] },
  { id: 'sd-301', name: 'SD-301', sub: 'Stardust · HQ rack', family: 'Stardust', mat: (n) => /Front.Panel/i.test(n) ? 'rack' : /Cover|Side.Panel|Rear.Panel/i.test(n) ? 'rackCover' : /Light.Guide|Sepertor/i.test(n) ? 'dark' : /RJ.45|N.type|SMA|^part/i.test(n) ? 'nickel' : common(n) ?? 'dark', decals: [[rackPanel, 0.5, 0.5, 1, /Front.Panel/i]] },
  { id: 'afe-301', top: true, rz: -Math.PI / 2, name: 'AFE-301', sub: 'Stardust · active front end', family: 'Stardust', mat: (n) => /Body|HSK|Cover/i.test(n) ? 'alu' : /TNC|N.type|SMA/i.test(n) ? 'brass' : common(n) ?? 'alu', decals: [[afeLogo, 0.5, 0.395, 0.176]] },
  { id: 'vts-300', top: true, rz: Math.PI / 2, name: 'VTS-300', sub: 'Flipper · vehicle', flip: true, ...flipperBox('tan', 'VTS-300', FULL_LEGEND) },
  { id: 'vts-301', top: true, name: 'VTS-301', sub: 'Flipper · HQ', ...flipperBox('tan', 'VTS-301', NO_SWITCH_LEGEND) },
  { id: 'mts-400', top: true, rz: Math.PI / 2, name: 'MTS-400', sub: 'Flipper · maritime', flip: true, ...flipperBox('navy', 'MTS-400', FULL_LEGEND) },
  { id: 'ats-500', top: true, rz: Math.PI / 2, name: 'ATS-500', sub: 'Flipper · aircraft', flip: true, ...flipperBox('graphite', 'ATS-500', FULL_LEGEND) },
  { id: 'ats-502', top: true, name: 'FE-300', sub: 'Flipper · active front end', family: 'Flipper', mat: (n) => common(n) ?? 'graphite', decals: [[ats502Plate, 0.5, 0.47, 0.56]] },
];

const ray = new THREE.Raycaster();
async function buildStep(D) {
  const g = await load(D.id), m = g.scene.clone(true);
  if (D.flip) m.rotation.z = Math.PI;
  let root = m;
  if (D.top) { root = new THREE.Group(); root.add(m); root.rotation.x = Math.PI / 2; root.updateMatrixWorld(true); } // label face is the top: turn it to the camera
  if (D.rz) { const r2 = new THREE.Group(); r2.add(root); r2.rotation.z = D.rz; root = r2; } // connectors to the side they sit on in the product photos
  const meshes = [];
  m.traverse((o) => {
    if (!o.isMesh) return; const n = nameOf(o);
    if (HIDE.test(o.name + '|' + n)) { o.visible = false; return; }
    o.material = M[D.mat(n)] || M.black; o.userData.part = n; meshes.push(o);
  });
  root.updateMatrixWorld(true);
  const box = new THREE.Box3(); meshes.forEach((o) => box.expandByObject(o));
  const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()), k = 100 / Math.max(s.x, s.y, s.z);
  const piv = new THREE.Group(), inner = new THREE.Group(); inner.add(root); root.position.sub(c); inner.scale.setScalar(k); piv.add(inner);
  piv.updateMatrixWorld(true);
  const fb = new THREE.Box3(); meshes.forEach((o) => fb.expandByObject(o));
  await document.fonts.load(font(600, 100));
  for (const [G, cx, cy, wf, only] of D.decals || []) {
    let b = fb; if (only) { b = new THREE.Box3(); meshes.filter((o) => only.test(o.userData.part)).forEach((o) => b.expandByObject(o)); }
    const cv = document.createElement('canvas'); cv.width = G.W; cv.height = G.H; G.draw(cv.getContext('2d'), G.W, G.H);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const w = (b.max.x - b.min.x) * wf, h = w * G.H / G.W;
    const px = b.min.x + (b.max.x - b.min.x) * cx, py = b.max.y - (b.max.y - b.min.y) * cy;
    // sit the print on the surface right under its centre (recessed label areas, ribbed bodies)
    ray.set(new THREE.Vector3(px, py, b.max.z + 50), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObjects(meshes, false)[0], z = hit ? hit.point.z : b.max.z;
    const dec = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: G.rough ?? 0.45, polygonOffset: true, polygonOffsetFactor: -2 }));
    dec.position.set(px, py, z + 0.08); dec.userData.decal = true; piv.add(dec);
  }
  fb.getCenter(c); // re-centre on the scaled box
  return { group: piv, box: fb };
}
async function buildHand(D) {
  const { group, box } = await buildDevice(D.id);
  group.traverse((o) => { if (o.isMesh && !o.material.map) boxUV(o.geometry); });
  const s = box.getSize(new THREE.Vector3()), k = 100 / Math.max(s.x, s.y, s.z);
  const piv = new THREE.Group(); group.scale.setScalar(k); piv.add(group);
  group.traverse((o) => { if (o.isMesh && o.material.map) o.userData.decal = true; });
  return { group: piv, box: box.clone().applyMatrix4(new THREE.Matrix4().makeScale(k, k, k)) };
}
export const buildModel = (id) => { const D = MODELS.find((d) => d.id === id); return D.hand ? buildHand(D) : buildStep(D); };

// Line-drawing twin of a built model: dark fill hides back lines, crease edges drawn with `lineMat`.
export function toWire(src, lineMat, fillMat) {
  const g = src.clone(true);
  const ms = []; g.traverse((o) => { if (o.isMesh) ms.push(o); });
  g.updateMatrixWorld(true);
  const full = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()), big = Math.max(full.x, full.y, full.z), sz = new THREE.Vector3();
  ms.forEach((o) => {
    if (o.userData.decal || !o.visible) { o.visible = false; return; }
    // tiny parts (screws, LEDs) would draw as stray white dots: keep them out of the line drawing
    if (new THREE.Box3().setFromObject(o).getSize(sz) && Math.max(sz.x, sz.y, sz.z) < big * 0.02) { o.visible = false; return; }
    o.material = fillMat;
    const ls = new LineSegments2(new LineSegmentsGeometry().setPositions(new THREE.EdgesGeometry(o.geometry, 14).attributes.position.array), lineMat);
    ls.renderOrder = 1; o.add(ls); // after the fills, so hidden lines are depth-tested away
  });
  return g;
}

// every material, by name, for the tuning panel
export const MATERIALS = { ...Object.fromEntries(Object.entries(HM).map(([k, v]) => ['hand.' + k, v])), ...M };
