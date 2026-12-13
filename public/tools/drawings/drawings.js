// The list of drawings. Add a product = add one line.
//   Traced from a PDF: { id, name, views:'views/<id>.json' }   → see tools/pdf-to-views.py
//   Drawn in code:      { id, name, build }                    → see products/stardust.js
//   From a 3D model:    { id, name, model:'models/file.obj' }  → .obj / .glb / .stl, units in mm
//     rotate:[x,y,z]  degrees, to face the product front-on (+Z = front, +Y = up)
//     scale           multiplier to get millimetres (e.g. 1000 if the file is in metres)
//     threshold       crease angle for edges, default 30
import stardust from './products/stardust.js';

export default [
  {id: 'sd-100', name: 'SD-100', build: stardust},
  {id: 'sd-200', name: 'SD-200', views: 'views/sd-200.json'},
  {id: 'afe-301', name: 'AFE-301' /* , model: 'models/afe-301.obj' */},
  {id: 'bt-100', name: 'Bittel BT-100' /* , model: 'models/bt-100.obj' */},
  {id: 'sd-301', name: 'SD-301' /* , model: 'models/sd-301.obj' */},
  {id: 'hts-100', name: 'HTS-100', views: 'views/hts-100.json'},
  {id: 'vts-300', name: 'VTS-300', views: 'views/vts-300.json'},
  {id: 'vts-301', name: 'VTS-301', views: 'views/vts-301.json'},
  {id: 'mts-400', name: 'MTS-400', views: 'views/mts-400.json'},
  {id: 'ats-500', name: 'ATS-500', views: 'views/ats-500.json'},
  {id: 'ats-502', name: 'ATS-502', views: 'views/ats-502.json'},
];
