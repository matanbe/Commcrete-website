// Rough approximation from the MTS-400 reference sheet + spec sheet (150 x 145 x 50 mm).
// Same chassis as the VTS line, marine-rated: side vents instead of top, 3 front connectors.
import { shell } from './_shell.js';
export default function build(api) {
  shell(api, 150, 50, 145, {
    vents: 'side',
    corners: 'slot',
    connectors: [
      { r: 6, x: -55, len: 7 },
      { r: 4.5, x: -40, len: 6 },
      { r: 5.5, x: -22, len: 8 },
    ],
  });
}
