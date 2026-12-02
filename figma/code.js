// Magic Glyphs for Figma: the plugin's main thread. The panel (ui.html) draws icons and GIFs; this file puts them
// on the canvas and keeps the licence key in Figma's client storage.
figma.showUI(__html__, { width: 360, height: 560, themeColors: true });

async function boot() {
  let device = await figma.clientStorage.getAsync('mg-device');
  if (!device) { device = 'fig-' + Math.random().toString(36).slice(2) + Date.now().toString(36); await figma.clientStorage.setAsync('mg-device', device); }
  figma.ui.postMessage({ type: 'boot', key: (await figma.clientStorage.getAsync('mg-key')) || '', device,
    favs: (await figma.clientStorage.getAsync('mg-favs')) || [], recent: (await figma.clientStorage.getAsync('mg-recent')) || [], selection: reading() });
}
// what the panel needs to know about the selection: a text layer's size, colour and weight (for Match text),
// or a Magic Glyphs icon and the look it was added with (for replacing it)
function hex(c) { const h = (v) => Math.round(v * 255).toString(16).padStart(2, '0'); return '#' + h(c.r) + h(c.g) + h(c.b); }
function glyphOf(n) { if (!n || typeof n.name !== 'string' || n.name.indexOf('magic-glyphs/') !== 0) return null;
  let look = null; try { look = JSON.parse(n.getPluginData('mg') || 'null'); } catch (e) { look = null; }
  return { name: n.name.slice(13).replace(/ \(animated\)$/, ''), look }; }
function reading() {
  const n = figma.currentPage.selection[0]; let text = null;
  if (n && n.type === 'TEXT') {
    const f = Array.isArray(n.fills) && n.fills[0] && n.fills[0].type === 'SOLID' ? n.fills[0] : null;
    text = { size: typeof n.fontSize === 'number' ? n.fontSize : 16, weight: typeof n.fontWeight === 'number' ? n.fontWeight : 400, color: f ? hex(f.color) : null };
  }
  return { type: 'selection', text, glyph: glyphOf(n) };
}
figma.on('selectionchange', () => figma.ui.postMessage(reading()));
boot();

function place(node) {
  const c = figma.viewport.center;
  node.x = Math.round(c.x - node.width / 2); node.y = Math.round(c.y - node.height / 2);
  const sel = figma.currentPage.selection[0];
  // drop into the selected frame when there is one
  if (sel && 'appendChild' in sel && sel.type !== 'INSTANCE') { sel.appendChild(node); node.x = 0; node.y = 0; } else figma.currentPage.appendChild(node);
  figma.currentPage.selection = [node];
}

figma.ui.onmessage = async (m) => {
  if (m.type === 'svg') {
    const node = figma.createNodeFromSvg(m.svg);
    node.name = 'magic-glyphs/' + m.name;
    if (m.look) node.setPluginData('mg', JSON.stringify(m.look));
    const old = m.replace ? figma.currentPage.selection[0] : null;
    if (old && glyphOf(old) && old.parent) {
      // take the old icon's place: same parent and layer order, same spot, same size
      const parent = old.parent, at = parent.children.indexOf(old);
      parent.insertChild(at, node); node.x = old.x; node.y = old.y;
      const k = Math.min(old.width, old.height) / Math.max(node.width, node.height); if (k > 0 && Math.abs(k - 1) > 0.001) node.rescale(k);
      old.remove(); figma.currentPage.selection = [node];
      figma.notify('Replaced with ' + m.name);
    } else { place(node); figma.notify('Added ' + m.name); }
  } else if (m.type === 'sheet') {
    // a whole kit (or search) as one sheet: a wrapping auto-layout frame with every icon inside
    const sheet = figma.createFrame(); sheet.name = 'Magic Glyphs / ' + m.title;
    sheet.layoutMode = 'HORIZONTAL'; sheet.layoutWrap = 'WRAP'; sheet.itemSpacing = Math.round(m.size * 0.75); sheet.counterAxisSpacing = Math.round(m.size * 0.75);
    sheet.paddingLeft = sheet.paddingRight = sheet.paddingTop = sheet.paddingBottom = m.size;
    const cols = Math.min(12, Math.ceil(Math.sqrt(m.items.length * 1.6)));
    sheet.resize(m.size * 2 + cols * m.size + (cols - 1) * sheet.itemSpacing, 100); sheet.primaryAxisSizingMode = 'FIXED'; sheet.counterAxisSizingMode = 'AUTO';
    sheet.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }]; sheet.cornerRadius = 12;
    for (const it of m.items) { const node = figma.createNodeFromSvg(it.svg); node.name = 'magic-glyphs/' + it.name; if (m.look) node.setPluginData('mg', JSON.stringify(m.look)); sheet.appendChild(node); }
    const c = figma.viewport.center; sheet.x = Math.round(c.x - sheet.width / 2); sheet.y = Math.round(c.y - sheet.height / 2);
    figma.currentPage.appendChild(sheet); figma.currentPage.selection = [sheet]; figma.viewport.scrollAndZoomIntoView([sheet]);
    figma.notify('Added ' + m.items.length + ' icons: ' + m.title);
  } else if (m.type === 'save-lists') {
    await figma.clientStorage.setAsync('mg-favs', Array.isArray(m.favs) ? m.favs.slice(0, 500) : []);
    await figma.clientStorage.setAsync('mg-recent', Array.isArray(m.recent) ? m.recent.slice(0, 36) : []);
  } else if (m.type === 'gif') {
    const img = figma.createImage(new Uint8Array(m.bytes));
    const r = figma.createRectangle();
    r.name = 'magic-glyphs/' + m.name + ' (animated)';
    r.resize(m.size, m.size);
    r.fills = [{ type: 'IMAGE', imageHash: img.hash, scaleMode: 'FIT' }];
    place(r);
    figma.notify('Added animated ' + m.name + ' (plays in prototypes and presentations)');
  } else if (m.type === 'save-key') {
    await figma.clientStorage.setAsync('mg-key', m.key || '');
  } else if (m.type === 'notify') {
    figma.notify(m.text, { error: !!m.error });
  }
};
