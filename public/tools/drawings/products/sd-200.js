// Rough approximation from the SD-200 reference sheet + spec sheet (145 x 100 x 30 mm).
// Wide chassis box, round MIL-style connector + buttons + status LEDs + rotary knob on the front edge.
export default function build(api) {
  const { box, seg, cyl, circ, V3 } = api;
  const w = 145, h = 30, d = 100;
  box(w, h, d, 0, 0, 0);
  // lid seam
  const i = 6;
  seg(V3(-w / 2 + i, h / 2, -d / 2 + i), V3(w / 2 - i, h / 2, -d / 2 + i));
  seg(V3(-w / 2 + i, h / 2, d / 2 - i), V3(w / 2 - i, h / 2, d / 2 - i));
  // round connector, front-left
  cyl(7, 6, 0, -w / 2 + 18, d / 2 - 1, 24);
  circ(V3(-w / 2 + 18, 0, d / 2), V3(1, 0, 0), V3(0, 1, 0), 9, 24);
  // SOS + channel buttons
  box(10, h * 0.5, 10, -w / 2 + 44, 0, d / 2 + 2);
  box(10, h * 0.5, 10, -w / 2 + 58, 0, d / 2 + 2);
  // status LED cluster
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    circ(V3(-w / 2 + 76 + c * 6, h / 2 - 6 - r * 6, d / 2), V3(1, 0, 0), V3(0, 1, 0), 1.2, 12);
  }
  // rotary channel knob, right edge
  cyl(9, 7, 0, w / 2 - 20, d / 2 - 1, 28);
}
