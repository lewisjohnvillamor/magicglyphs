// The icon maker without a browser: read an SVG (or trace a PNG), split it into parts, give each part a motion, and
// build an icon in the library's own format. The MCP server uses it so a coding assistant can animate a logo.
// The motions and feels match the icon maker at magicglyphs.com/maker exactly.
const svgpath = require('svgpath');
const zlib = require('zlib');
const { flatten } = require('./raster.js');

const r2 = (v) => Math.round(v * 100) / 100;
function pathAnim(ids, path, k) {
  if (!path || !Array.isArray(path.pts) || path.pts.length < 2) return [];
  const pts = path.pts, end = pts[pts.length - 1][0];
  const tx = pts.map(([t, x]) => [t, x * k]).concat([[end + 140, 0]]), ty = pts.map(([t, , y]) => [t, y * k]).concat([[end + 140, 0]]);
  return [{ l: ids, p: 'tx', k: tx, st: 260, d: 16 }, { l: ids, p: 'ty', k: ty, st: 260, d: 16 }];
}
const MOTIONS = {
  pop: { label: 'Pop', sound: 'pop', about: 'grows a little and springs back', make: (ids, b, k) => [{ l: ids, p: 's', k: [[0, .22 * k], [120, 0]], st: 420, d: 14, o: b.c }] },
  bounce: { label: 'Bounce', sound: 'bounce', about: 'jumps up and lands with a squash', make: (ids, b, k) => [{ l: ids, p: 'ty', k: [[0, -4 * k], [180, 0]], st: 300, d: 7 }, { l: ids, p: 'sy', k: [[240, -.14 * k], [320, 0]], st: 500, d: 12, o: [b.c[0], b.y2] }] },
  drop: { label: 'Drop in', sound: 'drop', about: 'falls in from above and lands', make: (ids, b, k) => [{ l: ids, p: 'ty', from: -7 * k, k: [[0, 0]], st: 260, d: 11 }, { l: ids, p: 'sy', k: [[170, -.12 * k], [250, 0]], st: 500, d: 12, o: [b.c[0], b.y2] }] },
  wiggle: { label: 'Wiggle', sound: 'ratchet', about: 'rocks left and right', make: (ids, b, k) => [{ l: ids, p: 'r', k: [[0, -14 * k], [90, 12 * k], [180, -8 * k], [270, 0]], st: 320, d: 10, o: b.c }] },
  swing: { label: 'Swing', sound: 'swish', about: 'swings from its top edge, like a sign', make: (ids, b, k) => [{ l: ids, p: 'r', k: [[0, 18 * k], [200, 0]], st: 160, d: 5, o: [b.c[0], b.y1] }] },
  spin: { label: 'Spin', sound: 'whoosh', about: 'turns a full circle', make: (ids, b, k) => [{ l: ids, p: 'r', from: -360 * Math.min(1, k), k: [[0, 0]], st: 120, d: 14, o: b.c }] },
  slide: { label: 'Slide', sound: 'swish', about: 'slides sideways and back', make: (ids, b, k) => [{ l: ids, p: 'tx', k: [[0, 4 * k], [180, 0]], st: 300, d: 9 }] },
  shake: { label: 'Shake', sound: 'buzz', about: 'shakes side to side, like "no"', make: (ids, b, k) => [{ l: ids, p: 'tx', k: [[0, -2 * k], [60, 2 * k], [120, -2 * k], [180, 1.5 * k], [240, 0]], st: 900, d: 20 }] },
  float: { label: 'Float', sound: 'breeze', about: 'drifts up gently and settles', make: (ids, b, k) => [{ l: ids, p: 'ty', k: [[0, -2.5 * k], [260, 0]], st: 120, d: 6 }] },
  pulse: { label: 'Pulse', sound: 'thump', about: 'beats twice, like a heart', make: (ids, b, k) => [{ l: ids, p: 's', k: [[0, .18 * k], [110, 0], [240, .12 * k], [340, 0]], st: 420, d: 15, o: b.c }] },
  tilt: { label: 'Tilt', sound: 'tap', about: 'tips over on its base and back', make: (ids, b, k) => [{ l: ids, p: 'r', k: [[0, -10 * k], [160, 0]], st: 300, d: 9, o: [b.c[0], b.y2] }] },
  jelly: { label: 'Jelly', sound: 'wobble', about: 'wobbles like jelly', make: (ids, b, k) => [{ l: ids, p: 'sx', k: [[0, .22 * k], [110, -.14 * k], [220, .07 * k], [330, 0]], st: 360, d: 9, o: [b.c[0], b.y2] }, { l: ids, p: 'sy', k: [[0, -.18 * k], [110, .12 * k], [220, -.05 * k], [330, 0]], st: 360, d: 9, o: [b.c[0], b.y2] }] },
  flip: { label: 'Flip', sound: 'flip', about: 'flips over sideways', make: (ids, b, k) => [{ l: ids, p: 'sx', k: [[0, -2 * Math.min(1, k)], [260, 0]], st: 220, d: 11, o: b.c }] },
  zoom: { label: 'Zoom in', sound: 'swoop', about: 'grows in from small', make: (ids, b, k) => [{ l: ids, p: 's', from: -Math.min(.95, .8 * k), k: [[0, 0]], st: 300, d: 13, o: b.c }] },
  nod: { label: 'Nod', sound: 'woodblock', about: 'nods, like "yes"', make: (ids, b, k) => [{ l: ids, p: 'r', k: [[0, 9 * k], [120, -6 * k], [240, 4 * k], [360, 0]], st: 380, d: 13, o: [b.c[0], b.y2] }] },
  rise: { label: 'Rise', sound: 'rise', about: 'rises up into place', make: (ids, b, k) => [{ l: ids, p: 'ty', from: 6 * k, k: [[0, 0]], st: 240, d: 12 }, { l: ids, p: 's', k: [[0, -.12 * k], [200, 0]], st: 300, d: 12, o: b.c }] },
  none: { label: 'Still', sound: 'tap', about: 'does not move', make: () => [] },
  path: { label: 'Along a path', sound: 'swish', about: 'follows points you give, then springs back', make: (ids, b, k, path) => pathAnim(ids, path, k) },
};
const FEEL = { snappy: { st: 1.45, d: 1.25 }, normal: { st: 1, d: 1 }, bouncy: { st: .9, d: .55 } };

// ---------- reading an SVG without a browser ----------
const SKIP = new Set(['defs', 'clippath', 'mask', 'symbol', 'title', 'desc', 'metadata', 'style', 'script', 'foreignobject', 'pattern', 'lineargradient', 'radialgradient', 'filter', 'marker', 'text']);
const SHAPES = new Set(['path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon']);
function attrs(s) {
  const a = {}; s.replace(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g, (_, k, __, v1, v2) => { a[k.toLowerCase()] = v1 !== undefined ? v1 : v2; return ''; });
  if (a.style) for (const part of a.style.split(';')) { const m = part.split(':'); if (m.length === 2) { const k = m[0].trim().toLowerCase(); if (['fill', 'stroke', 'display', 'visibility', 'opacity'].includes(k)) a[k] = m[1].trim(); } }
  return a;
}
const num = (v, d = 0) => { v = parseFloat(v); return isFinite(v) ? v : d; };
function shapeToD(tag, a) {
  if (tag === 'path') return a.d || '';
  if (tag === 'circle' || tag === 'ellipse') {
    const cx = num(a.cx), cy = num(a.cy), rx = tag === 'circle' ? num(a.r) : num(a.rx), ry = tag === 'circle' ? num(a.r) : num(a.ry);
    if (rx <= 0 || ry <= 0) return ''; return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
  }
  if (tag === 'rect') {
    const x = num(a.x), y = num(a.y), w = num(a.width), h = num(a.height); if (w <= 0 || h <= 0) return '';
    let rx = a.rx !== undefined ? num(a.rx) : a.ry !== undefined ? num(a.ry) : 0; rx = Math.min(rx, w / 2, h / 2);
    if (!rx) return `M${x} ${y}h${w}v${h}h${-w}z`;
    return `M${x + rx} ${y}h${w - 2 * rx}a${rx} ${rx} 0 0 1 ${rx} ${rx}v${h - 2 * rx}a${rx} ${rx} 0 0 1 ${-rx} ${rx}h${-(w - 2 * rx)}a${rx} ${rx} 0 0 1 ${-rx} ${-rx}v${-(h - 2 * rx)}a${rx} ${rx} 0 0 1 ${rx} ${-rx}z`;
  }
  if (tag === 'line') return `M${num(a.x1)} ${num(a.y1)}L${num(a.x2)} ${num(a.y2)}`;
  const pts = (a.points || '').trim().split(/[\s,]+/).map(Number).filter(isFinite); if (pts.length < 4) return '';
  let d = 'M' + pts[0] + ' ' + pts[1]; for (let i = 2; i + 1 < pts.length; i += 2) d += 'L' + pts[i] + ' ' + pts[i + 1];
  return tag === 'polygon' ? d + 'z' : d;
}
// every drawable shape, with its transforms applied: [{d, filled}]
function readSvg(text) {
  text = String(text || '');
  if (text.length > 400000) throw new Error('That SVG is too large (over 400 KB). Icons are usually a few KB.');
  text = text.replace(/<!--[\s\S]*?-->/g, '').replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '').replace(/<\?[\s\S]*?\?>/g, '').replace(/<!DOCTYPE[^>]*>/gi, '');
  if (!/<svg[\s>]/i.test(text)) throw new Error('That is not an SVG: no <svg> element was found.');
  const out = [], stack = [{ tf: [], fill: null, stroke: null }]; let skip = 0, filled = 0, stroked = 0;
  const re = /<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g; let m;
  while ((m = re.exec(text))) {
    const close = !!m[1], tag = m[2].toLowerCase().replace(/^svg:/, ''), self = !!m[4] || /\/\s*$/.test(m[3]);
    if (close) { if (skip) { skip--; continue; } if (stack.length > 1 && (tag === 'g' || tag === 'svg' || tag === 'a')) stack.pop(); continue; }
    if (skip) { if (!self) skip++; continue; }
    if (SKIP.has(tag)) { if (!self) skip = 1; continue; }
    const a = attrs(m[3]), top = stack[stack.length - 1];
    const hidden = a.display === 'none' || a.visibility === 'hidden' || a.opacity === '0';
    const fill = a.fill || top.fill, stroke = a.stroke || top.stroke;
    if (tag === 'g' || tag === 'svg' || tag === 'a') {
      if (self) continue;
      const tf = top.tf.slice(); if (a.transform) tf.unshift(a.transform);
      if (tag === 'svg' && stack.length > 1 && (num(a.x) || num(a.y))) tf.unshift(`translate(${num(a.x)} ${num(a.y)})`);
      stack.push({ tf, fill, stroke }); if (hidden) { stack.pop(); skip = 1; } continue;
    }
    if (!SHAPES.has(tag) || hidden) continue;
    if (out.length >= 60) throw new Error('That SVG has more than 60 shapes. Simplify it or merge shapes, and try again.');
    let d = shapeToD(tag, a); if (!d || !/[0-9]/.test(d)) continue;
    try { let p = svgpath(d); if (a.transform) p = p.transform(a.transform); for (const t of top.tf) p = p.transform(t); d = p.abs().unarc().toString(); } catch (e) { continue; }
    const isFilled = tag === 'line' || tag === 'polyline' ? false : fill ? fill !== 'none' && fill !== 'transparent' : !(stroke && stroke !== 'none');
    if (isFilled) filled++; else stroked++;
    out.push({ d, filled: isFilled });
  }
  if (!out.length) throw new Error('No shapes were found in that SVG. Text and embedded images cannot be used; convert text to outlines first.');
  return { shapes: out, mode: filled > stroked ? 'filled' : 'outline' };
}

// ---------- geometry helpers ----------
const polys = (d) => flatten(d, null, 0.02).filter((q) => q.pts.length >= 6).map((q) => { const p = []; for (let i = 0; i < q.pts.length; i += 2) p.push([q.pts[i], q.pts[i + 1]]); return p; });
function area(l) { let a = 0; for (let i = 0; i < l.length; i++) { const [x1, y1] = l[i], [x2, y2] = l[(i + 1) % l.length]; a += x1 * y2 - x2 * y1; } return a / 2; }
function inside([x, y], poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
function box(ds) {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (const d of [].concat(ds)) for (const q of flatten(d, null, 0.02)) for (let i = 0; i < q.pts.length; i += 2) { const x = q.pts[i], y = q.pts[i + 1]; if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
  return isFinite(x1) ? { x1, y1, x2, y2 } : null;
}
const bbox = (ds) => { const b = box(ds); return b ? { c: [r2((b.x1 + b.x2) / 2), r2((b.y1 + b.y2) / 2)], y1: r2(b.y1), y2: r2(b.y2) } : { c: [12, 12], y1: 2, y2: 22 }; };
const polyD = (l) => 'M' + l.map(([x, y]) => r2(x) + ' ' + r2(y)).join('L') + 'Z';
// subpaths of a path, as separate path strings
function subpaths(d) { return svgpath(d).abs().toString().split(/(?=M)/).filter((s) => /[0-9]/.test(s)); }
// filled shapes made of several outlines become one part per outline, each keeping the holes inside it.
// Holes are rewound against their outline so they show as holes whatever fill rule the original used.
function splitFilled(d) {
  const subs = subpaths(d).map((s) => { const p = polys(s)[0]; return p ? { s, p, a: Math.abs(area(p)), sign: Math.sign(area(p)) } : null; }).filter((x) => x && x.a > 1e-6);
  if (subs.length <= 1) return [d];
  // depth: how many other outlines contain this one (even = a shape, odd = a hole)
  for (const x of subs) { x.parents = subs.filter((y) => y !== x && y.a > x.a && inside(x.p[0], y.p)); x.depth = x.parents.length; }
  const parts = subs.filter((x) => x.depth % 2 === 0).map((o) => ({ o, holes: [] }));
  for (const h of subs.filter((x) => x.depth % 2 === 1)) { const host = h.parents.filter((y) => y.depth === h.depth - 1).sort((a, b) => a.a - b.a)[0]; const pt = parts.find((q) => q.o === host); if (pt) pt.holes.push(h); }
  return parts.map(({ o, holes }) => o.s + holes.map((h) => (h.sign === o.sign ? polyD(h.p.slice().reverse()) : h.s)).join(''));
}
// scale and centre into the 24 grid: 20 units with 2 of padding, like the library icons
function fit(shapes) {
  const b = box(shapes.map((s) => s.d)); if (!b) throw new Error('The shapes have no size.');
  const k = 20 / Math.max(b.x2 - b.x1, b.y2 - b.y1, 1e-6), cx = (b.x1 + b.x2) / 2, cy = (b.y1 + b.y2) / 2;
  return shapes.map((s) => ({ ...s, d: svgpath(s.d).translate(-cx, -cy).scale(k).translate(12, 12).round(2).toString() }));
}

// ---------- PNG: decode (no dependencies) and trace into shapes ----------
function decodePng(buf) {
  buf = Buffer.from(buf);
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('Only PNG and SVG files can be read here. Save the image as a PNG or SVG first.');
  let o = 8, w, h, depth, type, inter, pal = null, trns = null; const idat = [];
  while (o < buf.length) {
    const len = buf.readUInt32BE(o), t = buf.toString('ascii', o + 4, o + 8), data = buf.subarray(o + 8, o + 8 + len); o += 12 + len;
    if (t === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; type = data[9]; inter = data[12]; }
    else if (t === 'PLTE') pal = data; else if (t === 'tRNS') trns = data; else if (t === 'IDAT') idat.push(data); else if (t === 'IEND') break;
  }
  if (inter) throw new Error('Interlaced PNGs are not supported. Save the image again without interlacing.');
  if (w * h > 25e6) throw new Error('That image is too large. Use one under 5000 by 5000 pixels.');
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type]; if (!ch) throw new Error('Unsupported PNG colour type.');
  const bpp = Math.max(1, (ch * depth) >> 3), stride = (w * ch * depth + 7) >> 3, raw = zlib.inflateSync(Buffer.concat(idat)), px = Buffer.alloc(stride * h);
  for (let y = 0, p = 0; y < h; y++) {
    const f = raw[p++], row = px.subarray(y * stride, (y + 1) * stride), prev = y ? px.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? row[x - bpp] : 0, b = prev ? prev[x] : 0, c = prev && x >= bpp ? prev[x - bpp] : 0, v = raw[p++];
      let r; if (f === 0) r = v; else if (f === 1) r = v + a; else if (f === 2) r = v + b; else if (f === 3) r = v + ((a + b) >> 1);
      else { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
      row[x] = r & 255;
    }
  }
  const rgba = new Uint8Array(w * h * 4), sample = (row, i) => { if (depth === 8) return row[i]; if (depth === 16) return row[i * 2]; const per = 8 / depth, byte = row[(i / per) | 0], sh = 8 - depth * (i % per + 1); return (byte >> sh) & ((1 << depth) - 1); };
  for (let y = 0; y < h; y++) { const row = px.subarray(y * stride, (y + 1) * stride);
    for (let x = 0; x < w; x++) { const j = (y * w + x) * 4, sc = depth < 8 && type !== 3 ? 255 / ((1 << depth) - 1) : 1;
      if (type === 3) { const i = sample(row, x); rgba[j] = pal[i * 3]; rgba[j + 1] = pal[i * 3 + 1]; rgba[j + 2] = pal[i * 3 + 2]; rgba[j + 3] = trns && i < trns.length ? trns[i] : 255; }
      else if (type === 0 || type === 4) { const g = sample(row, x * ch) * sc; rgba[j] = rgba[j + 1] = rgba[j + 2] = g; rgba[j + 3] = type === 4 ? sample(row, x * ch + 1) : 255; }
      else { rgba[j] = sample(row, x * ch); rgba[j + 1] = sample(row, x * ch + 1); rgba[j + 2] = sample(row, x * ch + 2); rgba[j + 3] = type === 6 ? sample(row, x * ch + 3) : 255; } } }
  return { width: w, height: h, data: rgba };
}
// the same tracer as the icon maker: threshold, follow pixel edges, smooth, group holes with their outline
function tracePng(buf) {
  const img = decodePng(buf), MAX = 512, k = Math.min(1, MAX / Math.max(img.width, img.height)), w = Math.max(1, Math.round(img.width * k)), h = Math.max(1, Math.round(img.height * k));
  const lum = new Float32Array(w * h), alpha = new Uint8Array(w * h); let hasAlpha = false;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    // box-average the source pixels that fall in this cell
    const sx0 = Math.floor(x / k), sx1 = Math.max(sx0 + 1, Math.floor((x + 1) / k)), sy0 = Math.floor(y / k), sy1 = Math.max(sy0 + 1, Math.floor((y + 1) / k));
    let L = 0, A = 0, n = 0;
    for (let sy = sy0; sy < Math.min(sy1, img.height); sy++) for (let sx = sx0; sx < Math.min(sx1, img.width); sx++) { const j = (sy * img.width + sx) * 4, a = img.data[j + 3] / 255; L += 255 - a * (255 - (0.2126 * img.data[j] + 0.7152 * img.data[j + 1] + 0.0722 * img.data[j + 2])); A += img.data[j + 3]; n++; }
    lum[y * w + x] = L / n; alpha[y * w + x] = A / n; if (A / n < 250) hasAlpha = true;
  }
  const mask = new Uint8Array(w * h);
  if (hasAlpha) for (let j = 0; j < mask.length; j++) mask[j] = alpha[j] > 127 ? 1 : 0;
  else { const t = otsu(lum); let on = 0; for (let j = 0; j < mask.length; j++) { mask[j] = lum[j] < t ? 1 : 0; on += mask[j]; } if (on > mask.length * 0.6) for (let j = 0; j < mask.length; j++) mask[j] ^= 1; }
  const loops = boundaries(mask, w, h).map((l) => simplify(relax(relax(relax(relax(l)))), 0.45)).filter((l) => l.length >= 3);
  const total = w * h, kept = loops.filter((l) => { const A = area(l); return A > 0 ? A > Math.max(6, total * 0.0004) : -A > Math.max(3, total * 0.00003); });
  if (!kept.length) throw new Error('Nothing to trace was found in that image. Try one with a clear shape on a plain background.');
  const outers = kept.filter((l) => area(l) > 0).sort((a, b) => area(b) - area(a)), holes = kept.filter((l) => area(l) < 0);
  const parts = outers.map((o) => ({ o, h: [] }));
  for (const hl of holes) { const p = parts.slice().reverse().find((q) => inside(hl[0], q.o)); if (p) p.h.push(hl); }
  return { shapes: parts.slice(0, 60).map((p) => ({ d: [p.o, ...p.h].map(smooth).join(''), filled: true })), mode: 'filled' };
}
function otsu(lum) {
  const hist = new Array(256).fill(0); for (const v of lum) hist[Math.max(0, Math.min(255, v | 0))]++;
  let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sB = 0, wB = 0, best = 0, t = 128; const n = lum.length;
  for (let i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; const wF = n - wB; if (!wF) break; sB += i * hist[i];
    const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) * (mB - mF); if (v > best) { best = v; t = i + 0.5; } }
  return t;
}
function boundaries(m, w, h) {
  const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[y * w + x] : 0), edges = new Map(), key = (x, y) => y * (w + 1) + x;
  const add = (x1, y1, x2, y2) => { const k = key(x1, y1); if (!edges.has(k)) edges.set(k, []); edges.get(k).push([x2, y2]); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y)) {
    if (!at(x, y - 1)) add(x, y, x + 1, y); if (!at(x + 1, y)) add(x + 1, y, x + 1, y + 1);
    if (!at(x, y + 1)) add(x + 1, y + 1, x, y + 1); if (!at(x - 1, y)) add(x, y + 1, x, y);
  }
  const loops = [];
  for (const [k0] of edges) {
    while (edges.get(k0) && edges.get(k0).length) {
      const sx = k0 % (w + 1), sy = (k0 / (w + 1)) | 0, loop = [[sx, sy]]; let px = sx, py = sy, dx = 0, dy = 0, guard = 0;
      for (;;) {
        const list = edges.get(key(px, py)); if (!list || !list.length) break;
        let pick = 0; if (list.length > 1) { const rx = -dy, ry = dx; const r = list.findIndex(([x, y]) => x - px === rx && y - py === ry); pick = r >= 0 ? r : 0; }
        const [nx, ny] = list.splice(pick, 1)[0]; dx = nx - px; dy = ny - py; px = nx; py = ny;
        if (px === sx && py === sy) break; loop.push([px, py]); if (++guard > 400000) break;
      }
      loops.push(loop);
    }
  }
  return loops;
}
function relax(l) { const n = l.length; if (n < 8) return l; return l.map((p, i) => { const a = l[(i - 1 + n) % n], b = l[(i + 1) % n]; return [p[0] * 0.5 + (a[0] + b[0]) * 0.25, p[1] * 0.5 + (a[1] + b[1]) * 0.25]; }); }
function simplify(l, eps) {
  if (l.length < 4) return l;
  let far = 0, fd = -1; for (let i = 1; i < l.length; i++) { const d = (l[i][0] - l[0][0]) ** 2 + (l[i][1] - l[0][1]) ** 2; if (d > fd) { fd = d; far = i; } }
  const rdp = (pts) => { if (pts.length < 3) return pts; const [a, b] = [pts[0], pts[pts.length - 1]]; let idx = 0, max = 0;
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
    for (let i = 1; i < pts.length - 1; i++) { const d = Math.abs((b[1] - a[1]) * pts[i][0] - (b[0] - a[0]) * pts[i][1] + b[0] * a[1] - b[1] * a[0]) / L; if (d > max) { max = d; idx = i; } }
    if (max <= eps) return [a, b]; const left = rdp(pts.slice(0, idx + 1)), right = rdp(pts.slice(idx)); return left.slice(0, -1).concat(right); };
  const one = rdp(l.slice(0, far + 1)), two = rdp(l.slice(far).concat([l[0]]));
  return one.slice(0, -1).concat(two.slice(0, -1));
}
function smooth(l) {
  const n = l.length, f = (v) => +v.toFixed(2), P = (i) => l[(i + n) % n];
  let d = 'M' + f(l[0][0]) + ' ' + f(l[0][1]);
  for (let i = 0; i < n; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const seg = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), cap = (v) => { const L = Math.hypot(v[0], v[1]), m = seg / 3; return L > m ? [v[0] * m / L, v[1] * m / L] : v; };
    const t1 = cap([(p2[0] - p0[0]) / 6, (p2[1] - p0[1]) / 6]), t2 = cap([(p3[0] - p1[0]) / 6, (p3[1] - p1[1]) / 6]);
    d += 'C' + f(p1[0] + t1[0]) + ' ' + f(p1[1] + t1[1]) + ' ' + f(p2[0] - t2[0]) + ' ' + f(p2[1] - t2[1]) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
  }
  return d + 'Z';
}

// ---------- artwork -> parts ----------
// source: SVG text, or PNG bytes. Returns the parts on the 24 grid and whether the art is filled or line art.
function load(source) {
  const isPng = Buffer.isBuffer(source) || source instanceof Uint8Array;
  const r = isPng ? tracePng(source) : readSvg(source);
  let shapes = [];
  for (const s of r.shapes) if (s.filled) for (const d of splitFilled(s.d)) shapes.push({ d, filled: true }); else shapes.push(s);
  shapes = fit(shapes.slice(0, 60));
  const parts = shapes.map((s, i) => ({ id: 'p' + i, d: s.d, filled: s.filled }));
  return { parts, mode: r.mode, traced: isPng };
}
// plain words for where each part is and how big, so an assistant can match "the small star" to a part
function describe(parts) {
  const all = box(parts.map((p) => p.d)), W = all.x2 - all.x1 || 1, H = all.y2 - all.y1 || 1;
  const sizes = parts.map((p) => { const ps = polys(p.d); return ps.reduce((s, l) => s + area(l), 0); }).map(Math.abs);
  const biggest = Math.max(...sizes, 1e-6);
  return parts.map((p, i) => {
    const b = box(p.d), cx = ((b.x1 + b.x2) / 2 - all.x1) / W, cy = ((b.y1 + b.y2) / 2 - all.y1) / H;
    const v = cy < .34 ? 'top' : cy > .66 ? 'bottom' : '', hz = cx < .34 ? 'left' : cx > .66 ? 'right' : '';
    const where = v || hz ? [v, hz].filter(Boolean).join(' ') : 'centre';
    const rel = sizes[i] / biggest, size = rel > .6 ? 'large' : rel > .2 ? 'medium' : 'small';
    const holes = p.filled ? subpaths(p.d).length - 1 : 0;
    const within = parts.filter((q, j) => j !== i && (() => { const o = box(q.d); return o.x1 <= b.x1 && o.y1 <= b.y1 && o.x2 >= b.x2 && o.y2 >= b.y2 && (o.x2 - o.x1) * (o.y2 - o.y1) > (b.x2 - b.x1) * (b.y2 - b.y1) * 1.5; })()).map((q) => parts.indexOf(q) + 1);
    return { part: i + 1, id: p.id, size, where, width: r2(b.x2 - b.x1), height: r2(b.y2 - b.y1), holes, inside: within, kind: p.filled ? 'filled shape' : 'line',
      text: `Part ${i + 1}: ${size} ${p.filled ? 'filled shape' : 'line'}, ${where}${holes ? `, with ${holes} hole${holes > 1 ? 's' : ''}` : ''}${within.length ? `, inside part ${within.join(' and ')}` : ''} (${r2(b.x2 - b.x1)} × ${r2(b.y2 - b.y1)} of 24)` };
  });
}

// ---------- building the icon ----------
// o: {name, parts (from load), mode 'filled'|'outline', motion (for every part not listed), strength, feel,
//     each: [{part (1-based) or id, motion, delay ms, amount .2-2, speed .5-2, bounce .4-2, still, path:{pts:[[ms,x,y],...]}}], sound, soundSettings, tags, details: [part numbers]}
function build(o) {
  const parts = o.parts, mode = ['outline', 'filled'].includes(o.mode) ? o.mode : 'auto', strength = Math.max(.2, Math.min(2, +o.strength || 1)), feel = FEEL[o.feel] || FEEL.normal;
  const name = String(o.name || 'my-icon').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'my-icon';
  const motion = o.motion || 'pop'; if (!MOTIONS[motion]) throw new Error(`Unknown motion "${motion}". Use one of: ${Object.keys(MOTIONS).join(', ')}`);
  const byRef = (ref) => typeof ref === 'number' ? parts[ref - 1] : parts.find((p) => p.id === ref || p.id === 'p' + (+ref - 1));
  const set = new Map();
  for (const e of o.each || []) { const p = byRef(e.part); if (!p) throw new Error(`There is no part ${e.part}. This artwork has ${parts.length} part${parts.length > 1 ? 's' : ''}.`);
    if (e.motion && !MOTIONS[e.motion]) throw new Error(`Unknown motion "${e.motion}". Use one of: ${Object.keys(MOTIONS).join(', ')}`);
    if (e.motion === 'path' && !(e.path && Array.isArray(e.path.pts) && e.path.pts.length >= 2)) throw new Error('The "path" motion needs path.pts: [[ms, x, y], ...] with at least two points, in grid units from where the part starts.');
    const lim = (v, a, b) => { v = +v; return isFinite(v) && v > 0 ? Math.max(a, Math.min(b, v)) : 1; };
    set.set(p.id, { motion: e.still ? null : e.motion || null, delay: Math.max(0, Math.min(3000, +e.delay || 0)), amt: lim(e.amount, .2, 2), spd: lim(e.speed, .5, 2), bnc: lim(e.bounce, .4, 2), still: !!e.still, path: e.path }); }
  if (motion === 'path' && !(o.path && Array.isArray(o.path.pts))) throw new Error('The "path" motion needs path.pts: [[ms, x, y], ...].');
  const details = new Set((o.details || []).map((r) => (byRef(r) || {}).id));
  const L = parts.map((p) => ({ i: p.id, k: details.has(p.id) ? 'i' : mode === 'outline' ? 'c' : mode === 'filled' || p.filled ? 'f' : 'c', p: [{ d: p.d }] }));
  const tune = (a) => ({ ...a, st: Math.round(a.st * feel.st), d: r2(a.d * feel.d), k: a.k.map(([t, v]) => [t, r2(v)]), ...(a.from !== undefined ? { from: r2(a.from) } : {}) });
  const later = (a, D) => D > 0 ? { ...a, k: [[0, a.from !== undefined ? a.from : 0], ...a.k.map(([t, v]) => [t + D, v])] } : a;
  // a part's own timing, the same sums as the icon maker's "How far", "Speed" and "Bounce" sliders
  const tuned = (x) => x.amt !== 1 || x.spd !== 1 || x.bnc !== 1;
  const partTune = (a, x) => { if (!tuned(x)) return a;
    const sp = Math.min(x.spd, Math.sqrt(2000 / Math.max(20, a.st)));   // a spring can only be made so stiff: one speed-up for timing, stiffness and damping
    const o = { ...a, k: a.k.map(([t, v]) => [Math.round(t / sp), r2(v * x.amt)]), st: Math.max(20, Math.round(a.st * sp * sp)), d: r2(Math.max(2, a.d * sp / x.bnc)) };
    if (a.from !== undefined) o.from = r2(a.from * x.amt); return o; };
  const own = parts.filter((p) => set.has(p.id) && !set.get(p.id).still && (set.get(p.id).motion || set.get(p.id).delay > 0 || tuned(set.get(p.id))));
  const ownIds = new Set(own.map((p) => p.id)), shared = parts.filter((p) => !ownIds.has(p.id) && !(set.get(p.id) || {}).still);
  let A = [];
  if (shared.length) A = MOTIONS[motion].make(shared.map((p) => p.id).join(' '), bbox(shared.map((p) => p.d)), strength, o.path).map(tune);
  for (const p of own) { const s = set.get(p.id), m = s.motion || motion;
    A.push(...MOTIONS[m].make(p.id, bbox([p.d]), strength, m === 'path' ? s.path || o.path : o.path).map(tune).map((a) => partTune(a, s)).map((a) => later(a, s.delay))); }
  const firstMotion = (own[0] && set.get(own[0].id).motion) || motion;
  const ic = { n: name, c: 'custom', t: String(o.tags || '').replace(/[<>"&]/g, '').slice(0, 200), s: o.sound || MOTIONS[firstMotion].sound, L, A };
  const S = {}; for (const k of ['volume', 'pitch', 'speed', 'tone', 'pan', 'move', 'space', 'delay']) { const v = (o.soundSettings || {})[k]; if (typeof v === 'number' && isFinite(v)) S[k] = v; }
  if (Object.keys(S).length) ic.S = S;
  return ic;
}

// ---------- pictures for the assistant to look at ----------
function png(width, height, rgba) {
  const CRC = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; }
  const crc = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'ascii'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) { raw[y * (width * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1); }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(width, 0); ih.writeUInt32BE(height, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
// frames of the animation side by side on white, start to finish, so the motion can be judged from one still image
function filmstrip(MG, ic, o) {
  o = o || {}; const R = require('./raster.js'), size = o.size || 104, n = o.frames || 8;
  const r = R.render(MG, ic, { size, style: o.style, color: o.color || '#1d1d1f', secondary: o.secondary, background: '#ffffff', fps: 30, lead: 0, hold: 0 });
  // pick frames spread over the time the icon is moving
  const times = []; let t = 0; for (const d of r.delays) { times.push(t); t += d; }
  const end = times[times.length - 1] || 0, pick = [];
  for (let i = 0; i < n; i++) { const want = end * Math.pow(i / (n - 1), 1.8); let best = 0; times.forEach((x, j) => { if (Math.abs(x - want) < Math.abs(times[best] - want)) best = j; }); pick.push(best); }
  const gap = 6, W = n * size + (n + 1) * gap, H = size + gap * 2, out = new Uint8Array(W * H * 4).fill(255);
  pick.forEach((fi, i) => { const f = r.frames[fi], ox = gap + i * (size + gap);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const s = (y * size + x) * 4, d = ((y + gap) * W + ox + x) * 4; out[d] = f[s]; out[d + 1] = f[s + 1]; out[d + 2] = f[s + 2]; out[d + 3] = 255; }
    for (let y = 0; y < size; y++) { const d = ((y + gap) * W + ox + size + Math.floor(gap / 2)) * 4; if (i < n - 1) { out[d] = out[d + 1] = out[d + 2] = 220; } } });
  return { png: png(W, H, out), seconds: r2(end), times: pick.map((j) => r2(times[j])) };
}
// each part in its own colour, so the assistant and the person can see which part is which
const PART_COLOURS = ['#e5484d', '#0091ff', '#30a46c', '#f76b15', '#8e4ec6', '#ffb224', '#12a594', '#d6409f', '#3e63dd', '#978365'];
function partsPicture(MG, parts, mode, size) {
  size = size || 320; const R = require('./raster.js'), out = new Uint8Array(size * size * 4).fill(255);
  parts.forEach((p, i) => {
    const ic = { n: '__part', c: 'x', t: '', L: [{ i: 'a', k: mode === 'outline' || !p.filled ? 'c' : 'f', p: [{ d: p.d }] }], A: [] };
    const r = R.render(MG, ic, { size, color: PART_COLOURS[i % PART_COLOURS.length], background: 'transparent', fps: 10, lead: 0, hold: 0 }), f = r.frames[r.frames.length - 1];
    for (let j = 0; j < f.length; j += 4) { const a = f[j + 3] / 255; if (!a) continue; for (let c = 0; c < 3; c++) out[j + c] = out[j + c] * (1 - a) + f[j + c] * a; }
  });
  return png(size, size, out);
}

module.exports = { MOTIONS, FEEL, readSvg, tracePng, decodePng, load, describe, build, filmstrip, partsPicture, png, PART_COLOURS };
