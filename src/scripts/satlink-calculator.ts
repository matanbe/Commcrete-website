import { WAVEFORMS, QUALITY, getQuality, type Waveform } from '../data/satlink';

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
    $('sm').textContent = avg.toFixed(1) + ' dB';
    $('sm').style.color = q.c;
    // seven blocks, No Link → Superior; lit up to this quality, in its colour
    const tier = QUALITY.length - 1 - QUALITY.indexOf(q);
    $('sbar').innerHTML = QUALITY.map((_, i) => `<div class="sseg"${i <= tier ? ` style="background:${q.c};border-color:${q.c}"` : ''}></div>`).join('');
    $('lab').textContent = ab.toFixed(1);
    $('lab').style.color = getQuality(ab).c;
    $('lba').textContent = ba.toFixed(1);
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
    updViews();
    $('re').style.display = '';
    $('rg').classList.remove('show');
    $('rp').classList.remove('on');
    $('ft').style.display = 'none';
    calc();
  }

  // realistic 3D model where one exists (spin-drag.js picks up data-spin3d), else the product photo
  const MODEL3D: Record<string, string> = { 'HTS-100': 'flipper', 'SD-100': 'stardust' };
  function updViews() {
    (['A', 'B'] as const).forEach((u) => {
      const m = $<HTMLSelectElement>('user' + u).value;
      const img = $<HTMLImageElement>('view' + u);
      if (m) { img.src = `/media/satlink/${m.toLowerCase()}.png`; img.alt = m; } else img.removeAttribute('src');
      const box = $('box' + u), id = m ? MODEL3D[m] ?? m.toLowerCase() : '';
      if (box.dataset.spin3d !== id) box.dataset.spin3d = id;
    });
  }

  // custom dropdowns over the native selects (the selects stay the source of truth)
  const chev = '<svg width="12" height="8" viewBox="0 0 12 8" fill="none"><path d="M1 1l5 5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  const openDDs = new Set<() => void>();
  function enhance(sel: HTMLSelectElement, thumbs: boolean) {
    const dd = document.createElement('div'); dd.className = 'dd';
    dd.innerHTML = `<button type="button" class="dd-btn" aria-haspopup="listbox" aria-expanded="false">${thumbs ? '<img class="dd-thumb" alt="">' : ''}<span class="dd-txt"><span class="dd-lbl">${sel.labels?.[0]?.textContent ?? ''}</span><span class="dd-val"></span></span><span class="dd-chev">${chev}</span></button><div class="dd-list" role="listbox" data-lenis-prevent></div>`;
    sel.after(dd);
    const btn = dd.querySelector<HTMLButtonElement>('.dd-btn')!, list = dd.querySelector<HTMLElement>('.dd-list')!;
    const val = dd.querySelector<HTMLElement>('.dd-val')!, th = dd.querySelector<HTMLImageElement>('.dd-thumb');
    const photo = (v: string) => `/media/satlink/${v.toLowerCase()}.png`;
    let hl = -1;
    const opts = () => [...list.querySelectorAll<HTMLButtonElement>('.dd-opt')];
    function render() {
      const opt = (o: HTMLOptionElement) => `<button type="button" role="option" class="dd-opt${o.value === sel.value ? ' sel' : ''}" data-v="${o.value}">${thumbs ? `<img class="dd-thumb" src="${photo(o.value)}" alt="">` : ''}${o.textContent}</button>`;
      list.innerHTML = [...sel.children].map((c) => c instanceof HTMLOptGroupElement
        ? `<div class="dd-group">${c.label}</div>${[...c.children].map((o) => opt(o as HTMLOptionElement)).join('')}`
        : opt(c as HTMLOptionElement)).join('');
      const cur = sel.selectedOptions[0];
      val.textContent = cur?.textContent ?? '';
      if (th) { if (cur) th.src = photo(cur.value); th.style.visibility = cur ? '' : 'hidden'; }
    }
    const close = () => { dd.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); openDDs.delete(close); };
    function open() {
      openDDs.forEach((c) => c()); render();
      dd.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); openDDs.add(close);
      hl = opts().findIndex((o) => o.classList.contains('sel')); mark();
      opts()[hl]?.scrollIntoView({ block: 'nearest' });
    }
    const mark = () => opts().forEach((o, i) => o.classList.toggle('hl', i === hl));
    function pick(v: string) { close(); if (v !== sel.value) { sel.value = v; sel.dispatchEvent(new Event('change')); } render(); btn.focus(); }
    btn.addEventListener('click', () => (dd.classList.contains('open') ? close() : open()));
    list.addEventListener('click', (e) => { const o = (e.target as HTMLElement).closest<HTMLButtonElement>('.dd-opt'); if (o) pick(o.dataset.v!); });
    dd.addEventListener('keydown', (e) => {
      const n = opts().length;
      if (!dd.classList.contains('open')) { if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); open(); } return; }
      if (e.key === 'Escape') { e.preventDefault(); close(); btn.focus(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); hl = (hl + 1) % n; mark(); opts()[hl].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); hl = (hl - 1 + n) % n; mark(); opts()[hl].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter' && hl >= 0) { e.preventDefault(); pick(opts()[hl].dataset.v!); }
    });
    // the logic refills / sets the selects directly; keep the face in sync
    new MutationObserver(render).observe(sel, { childList: true, subtree: true });
    sel.addEventListener('change', render);
    render();
    return render;
  }
  document.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('.satlink .dd')) openDDs.forEach((c) => c()); });

  $('waveform').addEventListener('change', onWFChange);
  $('userA').addEventListener('change', () => { updInfo(); updViews(); calc(); });
  $('userB').addEventListener('change', () => { updInfo(); updViews(); calc(); });
  $('fth').addEventListener('click', toggleTable);

  buildWFDropdown();
  populateModels();
  updWFInfo();
  updInfo();
  updViews();
  const faces = [enhance($('waveform'), false), enhance($('userA'), false), enhance($('userB'), false)];
  root.addEventListener('change', () => faces.forEach((f) => f()));
  calc();
}
