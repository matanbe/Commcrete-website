// The list of drawings. Add a product = add one line.
//   Drawn in code:  { id, name, build }                       → see products/stardust.js
//   From a model:   { id, name, model:'models/file.obj' }     → .obj / .glb / .stl, units in mm
//     rotate:[x,y,z]  degrees, to face the product front-on (+Z = front, +Y = up)
//     scale           multiplier to get millimetres (e.g. 1000 if the file is in metres)
//     threshold       crease angle for edges, default 30
import stardust from './products/stardust.js';

export default [
  {id: 'sd-100', name: 'SD-100', build: stardust},
  {id: 'sd-200', name: 'SD-200' /* , model: 'models/sd-200.obj' */},
  {id: 'afe-301', name: 'AFE-301' /* , model: 'models/afe-301.obj' */},
  {id: 'bt-100', name: 'Bittel BT-100' /* , model: 'models/bt-100.obj' */},
  {id: 'sd-301', name: 'SD-301' /* , model: 'models/sd-301.obj' */},
];
