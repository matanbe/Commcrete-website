// Shared rough-approximation helpers for the Flipper/Stardust box enclosures.
// These are quick box-primitive drawings from the reference PDFs + known dimensions,
// not traced CAD — good enough for a first pass, to refine once real models exist.
export function hcyl(api, r, len, x, y, z) {
  const g = new api.THREE.CylinderGeometry(r, r, len, 24);
  g.rotateX(Math.PI / 2);
  g.translate(x, y, z + len / 2);
  api.solid(g);
}

export function shell(api, w, h, d, { vents, corners, connectors = [] } = {}) {
  const { box, seg, circ, V3 } = api;
  box(w, h, d, 0, 0, 0);
  // lid seam, a touch in from the body edge
  const inset = Math.min(6, w * 0.08);
  seg(V3(-w / 2 + inset, h / 2, -d / 2 + inset), V3(w / 2 - inset, h / 2, -d / 2 + inset));
  seg(V3(-w / 2 + inset, h / 2, d / 2 - inset), V3(w / 2 - inset, h / 2, d / 2 - inset));
  seg(V3(-w / 2 + inset, h / 2, -d / 2 + inset), V3(-w / 2 + inset, h / 2, d / 2 - inset));
  seg(V3(w / 2 - inset, h / 2, -d / 2 + inset), V3(w / 2 - inset, h / 2, d / 2 - inset));

  if (vents === 'top') {
    const n = 9, x0 = -w / 2 + 14, x1 = w / 2 - 14;
    for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * i) / (n - 1); seg(V3(x, h / 2, -d / 2 + 6), V3(x, h / 2, d / 2 - 6)); }
  }
  if (vents === 'side') {
    const n = 7, z0 = -d / 2 + 6, z1 = d / 2 - 6;
    for (let i = 0; i < n; i++) {
      const z = z0 + ((z1 - z0) * i) / (n - 1);
      seg(V3(-w / 2, -h / 2 + 5, z), V3(-w / 2, h / 2 - 5, z));
      seg(V3(w / 2, -h / 2 + 5, z), V3(w / 2, h / 2 - 5, z));
    }
  }
  if (corners === 'bolt') {
    const bx = w / 2 - 9, bz = d / 2 - 9;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) circ(V3(sx * bx, h / 2, sz * bz), V3(1, 0, 0), V3(0, 0, 1), 2, 16);
  }
  if (corners === 'slot') {
    const fw = 10, fl = d * 0.55, fx = w / 2 + fw / 2 - 1;
    for (const sx of [-1, 1]) box(fw, h * 0.5, fl, sx * fx, -h * 0.1, 0);
  }

  for (const c of connectors) hcyl(api, c.r, c.len ?? 6, c.x, c.y ?? 0, c.z ?? d / 2);
}
