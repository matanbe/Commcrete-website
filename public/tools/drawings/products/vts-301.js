// Rough approximation from the VTS-301 reference sheet + spec sheet (150 x 145 x 50 mm).
// Same finned chassis as VTS-300, HQ variant with 2 front connectors.
import { shell } from './_shell.js';
export default function build(api) {
  shell(api, 150, 50, 145, {
    vents: 'top',
    corners: 'slot',
    connectors: [
      { r: 6, x: -50, len: 7 },
      { r: 5.5, x: -30, len: 8 },
    ],
  });
}
