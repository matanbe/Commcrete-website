import { WAVEFORMS, getQuality, type Waveform } from '../data/satlink';

/** DOM logic for the Satlink Master calculator, ported from Matan's reference HTML. */
export function initSatlinkCalculator() {
  const root = document.querySelector<HTMLElement>('.satlink');
  if (!root) return;
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!;

  function currentWF(): Waveform {
    return WAVEFORMS.find((w) => w.id === $<HTMLSelectElement>('waveform').value) ?? WAVEFORMS[0];
  }

  function buildWFDropdown() {
    const sel = $<HTMLSelectElement>('waveform');
    const groups: Record<string, Waveform[]> = {};
    WAVEFORMS.forEach((w) => { (groups[w.group] ??= []).push(w); });
    sel.innerHTML = Object.entries(groups)
      .map(([grp, wfs]) => `<optgroup label="${grp}">${wfs.map((w) => `<option value="${w.id}">${w.label}</option>`).join('')}</optgroup>`)
      .join('');
  }

  function populateModels() {
    const wf = currentWF();
    const ms = Object.keys(wf.models);
    (['userA', 'userB'] as const).forEach((id, i) => {
      const sel = $<HTMLSelectElement>(id);
      const prev = sel.value;
      sel.innerHTML = ms.map((m) => `<option value="${m}">${m}</option>`).join('');
      if (ms.includes(prev)) sel.value = prev;
      else if (i === 1 && ms.length > 1) sel.value = ms[1];
    });
  }

  function updInfo() {
    const wf = currentWF();
    (['A', 'B'] as const).forEach((u) => {
      const m = $<HTMLSelectElement>('user' + u).value;
      const s = wf.models[m];
      $('info' + u).innerHTML = s
        ? `<div class="chip">Antenna: <span>${s.ant}</span></div><div class="chip">Gain: <span>${s.gain} dBi</span></div>${s.pwr ? `<div class="chip">Power: <span>${s.pwr}W</span></div>` : ''}`
        : '';
    });
  }

  function updWFInfo() {
    const wf = currentWF();
    $('wfInfo').innerHTML = `<div class="chip">Threshold: <span>${wf.thr} dB</span></div><div class="chip">Bit rate: <span>${wf.bitrate} kbps</span></div>`;
  }

  function calc() {
    const wf = currentWF();
    const mA = $<HTMLSelectElement>('userA').value;
    const mB = $<HTMLSelectElement>('userB').value;
    const rows = wf.rows;

    let m = rows.find((r) => r[0] === mA && r[2] === mB);
    let sw = false;
    if (!m) { m = rows.find((r) => r[0] === mB && r[2] === mA); sw = true; }

    const rp = $('rp'), re = $('re'), rg = $('rg');

    if (!m) {
      re.style.display = '';
      rg.classList.remove('show');
      rp.classList.remove('on');
      $('ft').style.display = 'none';
      return;
    }

    const rawAB = m[4], rawBA = m[5];
    const ab = sw ? rawBA : rawAB, ba = sw ? rawAB : rawBA;
    const avg = (ab + ba) / 2, q = getQuality(avg);

    re.style.display = 'none';
    rg.classList.add('show');
    rp.classList.add('on');

    $('sqn').textContent = q.n;
    $('sqn').style.color = q.c;
    $('sm').textContent = avg.toFixed(2) + ' dB';
    $('sm').style.color = q.c;
    $('sf').style.width = q.fill + '%';
    $('sf').style.background = `linear-gradient(90deg,${q.c}88,${q.c})`;
    $('lab').textContent = ab.toFixed(2);
    $('lab').style.color = getQuality(ab).c;
    $('lba').textContent = ba.toFixed(2);
    $('lba').style.color = getQuality(ba).c;

    buildTable(wf, rows, mA, mB);
  }

  function buildTable(wf: Waveform, rows: Waveform['rows'], sA: string, sB: string) {
    $('ftt').textContent = `All Combinations — ${wf.label} @ ${wf.bitrate} kbps`;
    const tb = $('tb');
    tb.innerHTML = '';
    rows.forEach((r) => {
      const [mA, gA, mB, gB, ab, ba] = r, avg = (ab + ba) / 2, q = getQuality(avg);
      const sel = (mA === sA && mB === sB) || (mA === sB && mB === sA);
      const tr = document.createElement('tr');
      if (sel) tr.classList.add('hl');
      tr.innerHTML = `<td>${mA}</td><td style="color:var(--muted)">${gA} dBi</td><td>${mB}</td><td style="color:var(--muted)">${gB} dBi</td><td style="color:${getQuality(ab).c};font-weight:500">${ab.toFixed(2)}</td><td style="color:${getQuality(ba).c};font-weight:500">${ba.toFixed(2)}</td><td style="color:${q.c};font-weight:600">${avg.toFixed(2)}</td><td><span class="qbadge" style="background:${q.c}18;color:${q.c}"><span class="qdot" style="background:${q.c}"></span>${q.n}</span></td>`;
      tb.appendChild(tr);
    });
    $('ft').style.display = '';
  }

  function toggleTable() {
    const body = $('ftBody');
    const label = $('ftToggleLabel');
    const chevron = $('ftChevron');
    const open = body.style.display !== 'none';
    body.style.display = open ? 'none' : '';
    label.textContent = open ? 'Show' : 'Hide';
    chevron.style.transform = open ? '' : 'rotate(180deg)';
  }

  function onWFChange() {
    populateModels();
    updWFInfo();
    updInfo();
    syncPickerToWF();
    $('re').style.display = '';
    $('rg').classList.remove('show');
    $('rp').classList.remove('on');
    $('ft').style.display = 'none';
    calc();
  }

  // ---- custom model picker (wireframe-to-photo hover cards) ----
  function positionDrop(u: 'A' | 'B') {
    const trig = $('pickerTrigger' + u);
    const drop = $('pickerDrop' + u);
    const rect = trig.getBoundingClientRect();
    const dropW = drop.offsetWidth || 450;
    const centerX = rect.left + rect.width / 2;
    drop.style.top = rect.bottom + 8 + 'px';
    drop.style.left = Math.max(8, centerX - dropW / 2) + 'px';
  }

  function closeAllPickers() {
    (['A', 'B'] as const).forEach((x) => {
      $('pickerDrop' + x).classList.remove('open');
      $('pickerTrigger' + x).classList.remove('open');
    });
  }

  function togglePicker(u: 'A' | 'B') {
    const drop = $('pickerDrop' + u);
    const trig = $('pickerTrigger' + u);
    const isOpen = drop.classList.contains('open');
    closeAllPickers();
    if (!isOpen) {
      positionDrop(u);
      drop.classList.add('open');
      trig.classList.add('open');
    }
  }

  function selectModel(u: 'A' | 'B', model: string) {
    const sel = $<HTMLSelectElement>('user' + u);
    sel.value = model;
    $('pickerLabel' + u).textContent = model;
    [$('pickerGrid' + u), root.querySelector('#pickerGrid' + u + '_sd')].forEach((g) => {
      g?.querySelectorAll('.model-card').forEach((c) => c.classList.toggle('selected', (c as HTMLElement).dataset.model === model));
    });
    closeAllPickers();
    updInfo();
    calc();
  }

  function syncPickerToWF() {
    const wf = currentWF();
    const isSD = wf.group === 'Stardust';
    (['A', 'B'] as const).forEach((u) => {
      const flipGrid = root.querySelector<HTMLElement>('#pickerGrid' + u);
      const sdGrid = root.querySelector<HTMLElement>('#pickerGrid' + u + '_sd');
      if (!flipGrid || !sdGrid) return;
      flipGrid.style.display = isSD ? 'none' : '';
      sdGrid.style.display = isSD ? '' : 'none';

      const sel = $<HTMLSelectElement>('user' + u);
      const models = Object.keys(wf.models);
      if (!models.includes(sel.value)) {
        selectModel(u, u === 'B' && models.length > 1 ? models[1] : models[0]);
      } else {
        $('pickerLabel' + u).textContent = sel.value;
      }
    });
  }

  root.querySelectorAll<HTMLElement>('.model-picker-trigger').forEach((trig) => {
    const u = trig.dataset.user as 'A' | 'B';
    trig.addEventListener('click', () => togglePicker(u));
    trig.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePicker(u); }
      if (e.key === 'Escape') closeAllPickers();
    });
  });
  root.querySelectorAll<HTMLElement>('.model-card').forEach((card) => {
    const u = card.closest<HTMLElement>('.model-picker-wrap')!.dataset.user as 'A' | 'B';
    card.addEventListener('click', () => selectModel(u, card.dataset.model!));
  });
  document.addEventListener('click', (e) => {
    (['A', 'B'] as const).forEach((u) => {
      const wrap = root.querySelector('.model-picker-wrap[data-user="' + u + '"]');
      if (wrap && !wrap.contains(e.target as Node)) {
        $('pickerDrop' + u).classList.remove('open');
        $('pickerTrigger' + u).classList.remove('open');
      }
    });
  });
  window.addEventListener('scroll', () => {
    (['A', 'B'] as const).forEach((u) => { if ($('pickerDrop' + u).classList.contains('open')) positionDrop(u); });
  }, true);
  window.addEventListener('resize', () => {
    (['A', 'B'] as const).forEach((u) => { if ($('pickerDrop' + u).classList.contains('open')) positionDrop(u); });
  });

  $('waveform').addEventListener('change', onWFChange);
  $('userA').addEventListener('change', () => { updInfo(); calc(); });
  $('userB').addEventListener('change', () => { updInfo(); calc(); });
  $('fth').addEventListener('click', toggleTable);

  buildWFDropdown();
  populateModels();
  updWFInfo();
  updInfo();
  syncPickerToWF();
  calc();
}
