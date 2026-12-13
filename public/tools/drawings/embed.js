import { createViewer } from './viewer.js';
import drawings from './drawings.js';

function init(mount) {
  const viewer = createViewer(mount, {
    drawings,
    ink: '#e2dcd4',
    acc: '#ef7946',
    fill: '#181a20',
    dims: true,
  });
  mount.cdViewer = viewer;
  const initial = mount.dataset.cdInitial;
  if (initial) viewer.setDrawing(initial);
  mount.dispatchEvent(new CustomEvent('cd-ready', { detail: { viewer }, bubbles: true }));
}

document.querySelectorAll('[data-cd-mount]').forEach(init);
