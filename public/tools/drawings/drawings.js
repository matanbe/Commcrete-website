// The list of drawings. Add a product = add one line.
//   Drawn in code:  { id, name, build }                       → see products/stardust.js
//   From a model:   { id, name, model:'models/file.obj' }     → .obj / .glb / .stl, units in mm
//     rotate:[x,y,z]  degrees, to face the product front-on (+Z = front, +Y = up)
//     scale           multiplier to get millimetres (e.g. 1000 if the file is in metres)
//     threshold       crease angle for edges, default 30
import stardust from './products/stardust.js';
import sd200 from './products/sd-200.js';
import hts100 from './products/hts-100.js';
import vts300 from './products/vts-300.js';
import vts301 from './products/vts-301.js';
import mts400 from './products/mts-400.js';
import ats500 from './products/ats-500.js';
import ats502 from './products/ats-502.js';

export default [
  {id: 'sd-100', name: 'SD-100', build: stardust},
  {id: 'sd-200', name: 'SD-200', build: sd200},
  {id: 'afe-301', name: 'AFE-301' /* , model: 'models/afe-301.obj' */},
  {id: 'bt-100', name: 'Bittel BT-100' /* , model: 'models/bt-100.obj' */},
  {id: 'sd-301', name: 'SD-301' /* , model: 'models/sd-301.obj' */},
  {id: 'hts-100', name: 'HTS-100', build: hts100},
  {id: 'vts-300', name: 'VTS-300', build: vts300},
  {id: 'vts-301', name: 'VTS-301', build: vts301},
  {id: 'mts-400', name: 'MTS-400', build: mts400},
  {id: 'ats-500', name: 'ATS-500', build: ats500},
  {id: 'ats-502', name: 'ATS-502', build: ats502},
];
