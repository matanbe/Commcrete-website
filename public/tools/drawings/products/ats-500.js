// Rough approximation from the ATS-500 reference sheet + spec sheet (150 x 145 x 50 mm).
// Same chassis as the VTS line, avionics variant: flush-mounted with 4 corner bolts, 3 front connectors.
import { shell } from './_shell.js';
export default function build(api) {
  shell(api, 150, 50, 145, {
    vents: 'side',
    corners: 'bolt',
    connectors: [
      { r: 6, x: -55, len: 7 },
      { r: 4.5, x: -40, len: 6 },
      { r: 5.5, x: -22, len: 8 },
    ],
  });
}
