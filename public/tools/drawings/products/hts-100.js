// Rough approximation from the HTS-100 reference sheet + spec sheet (96 x 59 x 14 mm).
// Handheld slab body, antenna connector + data port on top, side PTT button.
export default function build(api) {
  const { box, seg, cyl, V3 } = api;
  const w = 59, h = 96, d = 14;
  box(w, h, d, 0, 0, 0);
  // front label/display recess
  const i = 6;
  seg(V3(-w / 2 + i, h / 2 - i, d / 2), V3(w / 2 - i, h / 2 - i, d / 2));
  seg(V3(-w / 2 + i, h / 2 - i - 20, d / 2), V3(w / 2 - i, h / 2 - i - 20, d / 2));
  seg(V3(-w / 2 + i, h / 2 - i, d / 2), V3(-w / 2 + i, h / 2 - i - 20, d / 2));
  seg(V3(w / 2 - i, h / 2 - i, d / 2), V3(w / 2 - i, h / 2 - i - 20, d / 2));
  // antenna + data connectors on top edge
  cyl(4, 7, h / 2, -w / 2 + 16, 0, 20);
  cyl(2.2, 4, h / 2, w / 2 - 14, 0, 16);
  // side PTT button
  box(3, 14, 6, w / 2 + 1.5, 6, 0);
}
