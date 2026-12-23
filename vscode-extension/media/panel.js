// The side panel: search, filter and preview icons, then insert them into the editor (the extension writes the code).
(function () {
  const vs = acquireVsCodeApi(), MG = window.MagicGlyphs, API = window.MG_API;
  const STYLES = ['outline', 'solid', 'duotone', 'glass', 'tile', 'offset', 'gradient', 'neon', 'dashed', 'multicolor', 'sticker', 'sketch', '3d', 'clay', 'glitch', 'halftone', 'hatched', 'inline', 'metallic', 'holographic', 'blueprint', 'badge', 'paper', 'pixel', 'isometric', 'emboss', 'chalk', 'stamp'];
  const state = { items: null, q: '', free: false, style: 'outline', key: false, sel: null, limit: 80, error: '' };
  const app = document.getElementById('app');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  app.innerHTML = `
    <div class="bar">
      <input id="q" type="search" placeholder="Search icons" aria-label="Search icons">
      <div class="row">
        <div class="seg" id="which"><button data-f="0" class="on">All</button><button data-f="1">Free</button></div>
        <button class="link" id="keyBtn">Licence key</button>
      </div>
    </div>
    <div class="grid-wrap" id="wrap"><p class="note" id="note">Loading icons…</p><div class="grid" id="grid"></div></div>
    <div class="panel" id="panel" hidden></div>`;
  const $ = (id) => document.getElementById(id);

  function found() {
    if (!state.items) return [];
    const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = state.items.filter((i) => (!state.free || i.free) && words.every((w) => i.text.includes(w)));
    const rank = (i) => (words.length && i.name === words.join('-') ? 0 : words.length && i.name.startsWith(words[0]) ? 1 : 2) * 2 + (i.free ? 0 : 1);
    return list.sort((a, b) => rank(a) - rank(b));
  }
  function drawGrid() {
    const list = found(), grid = $('grid'), note = $('note');
    note.hidden = !!(list.length || !state.items) && !state.error;
    note.textContent = state.error || (!state.items ? 'Loading icons…' : 'No icons match “' + state.q + '”.');
    if (state.items && !state.error) note.hidden = list.length > 0;
    grid.innerHTML = list.slice(0, state.limit).map((i) =>
      `<button class="tile${state.sel && state.sel.name === i.name ? ' on' : ''}" data-n="${esc(i.name)}" title="${esc(i.title)}" aria-label="${esc(i.title)}">
        <span class="thumb${i.free ? ' wide' : ''}"><img src="${API}/v1/canva/thumb/${esc(i.name)}" alt="" loading="lazy"></span>
        ${!i.free && !state.key ? '<span class="pro">Pro</span>' : ''}
      </button>`).join('');
    $('q').placeholder = state.items ? 'Search ' + state.items.length.toLocaleString('en') + ' icons' : 'Search icons';
    $('keyBtn').textContent = state.key ? 'Pro · remove key' : 'Licence key';
  }
  function drawPanel(data) {
    const p = $('panel'), s = state.sel;
    if (!s) { p.hidden = true; return; }
    p.hidden = false;
    const locked = !s.free && !state.key;
    p.innerHTML = `
      <div class="head">
        <span class="stage" id="stage" title="Click to play"></span>
        <div class="meta"><strong>${esc(s.title)}</strong><span>${s.free ? 'Free' : state.key ? 'Pro' : 'Needs a licence'}${s.cat ? ' · ' + esc(s.cat) : ''}</span></div>
        <button class="link x" id="close" aria-label="Close">✕</button>
      </div>
      ${locked ? `<p class="note left">This icon is part of the full library.</p>
        <div class="row"><button id="haveKey">I have a key</button><button class="primary" id="buy">Get a licence</button></div>`
      : `<div class="seg full" id="styles">${STYLES.map((x) => `<button data-s="${x}" class="${x === state.style ? 'on' : ''}">${x[0].toUpperCase() + x.slice(1)}</button>`).join('')}</div>
        <button class="primary" id="ins">Insert into editor</button>
        <button id="copyTag">Copy &lt;magic-glyph&gt; tag</button>`}`;
    $('close').onclick = () => { state.sel = null; drawPanel(); drawGrid(); };
    if (locked) {
      $('haveKey').onclick = () => vs.postMessage({ type: 'setKey' });
      $('buy').onclick = () => vs.postMessage({ type: 'buy' });
      return;
    }
    $('styles').onclick = (e) => { const b = e.target.closest('[data-s]'); if (!b) return; state.style = b.dataset.s; drawPanel(state.data); };
    $('ins').onclick = () => vs.postMessage({ type: 'insert', name: s.name, style: state.style });
    $('copyTag').onclick = () => vs.postMessage({ type: 'copy', text: `<magic-glyph name="${s.name}"${state.style === 'outline' ? '' : ` variant="${state.style}"`} sound></magic-glyph>` });
    if (data && data.n === s.name) {
      MG.register([data]);
      const st = $('stage');
      st.innerHTML = MG.svg(s.name, { style: state.style, size: 36 });
      const pl = MG.attach(st, s.name);
      pl.play();
      st.onmouseenter = st.onclick = () => pl.play();
    } else vs.postMessage({ type: 'icon', name: s.name });
  }

  $('q').addEventListener('input', (e) => { state.q = e.target.value; state.limit = 80; drawGrid(); });
  $('which').onclick = (e) => { const b = e.target.closest('[data-f]'); if (!b) return; state.free = b.dataset.f === '1'; [...$('which').children].forEach((x) => x.classList.toggle('on', x === b)); state.limit = 80; drawGrid(); };
  $('keyBtn').onclick = () => vs.postMessage({ type: state.key ? 'removeKey' : 'setKey' });
  $('grid').onclick = (e) => {
    const b = e.target.closest('[data-n]'); if (!b) return;
    state.sel = state.items.find((i) => i.name === b.dataset.n); state.data = null;
    drawGrid(); drawPanel();
  };
  $('grid').ondblclick = (e) => {
    const b = e.target.closest('[data-n]'); if (!b) return;
    const it = state.items.find((i) => i.name === b.dataset.n);
    if (it && (it.free || state.key)) vs.postMessage({ type: 'insert', name: it.name, style: state.style });
  };
  $('wrap').addEventListener('scroll', (e) => { const el = e.currentTarget; if (el.scrollTop + el.clientHeight > el.scrollHeight - 200 && state.limit < found().length) { state.limit += 80; drawGrid(); } });

  window.addEventListener('message', (e) => {
    const m = e.data;
    if (m.type === 'list') { state.items = m.items; state.error = ''; drawGrid(); }
    else if (m.type === 'error') { state.error = m.text; drawGrid(); }
    else if (m.type === 'key') { state.key = m.on; if (m.style) state.style = m.style; drawGrid(); if (state.sel) drawPanel(state.data); }
    else if (m.type === 'icon' && state.sel && m.name === state.sel.name) {
      if (m.locked) { state.key = false; drawGrid(); drawPanel(); }
      else if (m.data) { state.data = m.data; drawPanel(m.data); }
    }
  });
  vs.postMessage({ type: 'ready' });
})();
