// Rough approximation from the ATS-502 reference sheet + spec sheet (115 x 100 x 40 mm).
// Small square active front-end box, flanged corners, 2 front connectors.
import { shell } from './_shell.js';
export default function build(api) {
  shell(api, 115, 40, 100, {
    corners: 'bolt',
    connectors: [
      { r: 4.5, x: -28, len: 6 },
      { r: 6, x: 10, len: 7 },
    ],
  });
}
