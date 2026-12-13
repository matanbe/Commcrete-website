// Rough approximation from the VTS-300 reference sheet + spec sheet (150 x 145 x 50 mm).
// Finned vehicle-mount chassis, 3 front connectors, slotted mounting flanges.
import { shell } from './_shell.js';
export default function build(api) {
  shell(api, 150, 50, 145, {
    vents: 'top',
    corners: 'slot',
    connectors: [
      { r: 6, x: -55, len: 7 },
      { r: 4.5, x: -40, len: 6 },
      { r: 5.5, x: -22, len: 8 },
    ],
  });
}
