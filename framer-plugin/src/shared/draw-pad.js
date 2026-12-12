// The icon maker's drawing pad: draw an icon on the same 24-unit grid the library uses, with snapping and shape tools.
// Every shape becomes one part of the icon, so it can be given its own motion straight away.
// The geometry (shapeD, boxOf, moved, scaled, simplify, snapTo) is plain functions, used by the pad and by the tests.
const NS = 'http://www.w3.org/2000/svg';
const r2 = (v) => Math.round(v * 100) / 100;
export const SIZE = 24, MAX_SHAPES = 40;
export const snapTo = (v, step) => (step ? r2(Math.round(v / step) * step) : r2(v));
const inside = (v) => Math.max(0, Math.min(SIZE, v));
// ---- grids: squares, circles (rings and spokes around the middle) and triangles (an equilateral lattice) ----
// Each grid snaps a point to its own nearest crossing. `step` is 1 (whole steps), 0.5 (half steps) or 0 (off).
export const GRIDS = ['square', 'circle', 'tri'];
const C = SIZE / 2, TRI_H = Math.sqrt(3) / 2;
export function snapGrid(p, grid, step) {
  if (!step) return [r2(p[0]), r2(p[1])];
  if (grid === 'circle') {
    // rings every step, spokes every 15 degrees (7.5 on half steps); the middle is a crossing too
    const dx = p[0] - C, dy = p[1] - C, r = Math.round(Math.hypot(dx, dy) / step) * step; if (!r) return [C, C];
    const da = (step >= 1 ? 15 : 7.5) * Math.PI / 180, a = Math.round(Math.atan2(dy, dx) / da) * da;
    return [r2(C + r * Math.cos(a)), r2(C + r * Math.sin(a))];
  }
  if (grid === 'tri') {
    // triangles with sides of 2 squares (1 on half steps), with a crossing at the middle of the pad
    const a = step * 2, h = a * TRI_H, j0 = Math.round((p[1] - C) / h); let best = null, bd = Infinity;
    for (const j of [j0 - 1, j0, j0 + 1]) { const y = C + j * h, i = Math.round((p[0] - C) / a - j / 2), x = C + a * (i + j / 2), d = (x - p[0]) ** 2 + (y - p[1]) ** 2; if (d < bd) { bd = d; best = [x, y]; } }
    return [r2(best[0]), r2(best[1])];
  }
  return [snapTo(p[0], step), snapTo(p[1], step)];
}
// several grids can be on at once: the point goes to the nearest crossing of any of them
export function snapGrids(p, grids, step) {
  if (!step || !grids.length) return [r2(p[0]), r2(p[1])];
  let best = null, bd = Infinity;
  for (const g of grids) { const q = snapGrid(p, g, step), d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2; if (d < bd) { bd = d; best = q; } }
  return best;
}
// the lines of each grid, as path data: [thin lines, strong lines]
export function gridLines(grid) {
  let thin = '', major = '';
  if (grid === 'circle') {
    for (let r = 1; r <= 17; r++) { const d = `M${C - r} ${C}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; if (r % 4 === 0) major += d; else thin += d; }
    for (let k = 0; k < 24; k++) { const a = k * 15 * Math.PI / 180, d = `M${C} ${C}L${r2(C + 17 * Math.cos(a))} ${r2(C + 17 * Math.sin(a))}`; if (k % 3 === 0) major += d; else thin += d; }
  } else if (grid === 'tri') {
    const a = 2, h = a * TRI_H, R = 40;
    for (let j = -8; j <= 8; j++) { const y = r2(C + j * h), d = `M${-2} ${y}H${SIZE + 2}`; if (j % 2 === 0) major += d; else thin += d; }
    for (let k = -14; k <= 14; k++) for (const sgn of [1, -1]) { const x = C + k * a, d = `M${r2(x - sgn * R / 2)} ${r2(C - R * TRI_H)}L${r2(x + sgn * R / 2)} ${r2(C + R * TRI_H)}`; if (k % 2 === 0) major += d; else thin += d; }
  } else {
    for (let i = 0; i <= SIZE; i++) { const d = `M${i} 0V${SIZE}M0 ${i}H${SIZE}`; if (i % 4 === 0) major += d; else thin += d; }
  }
  return [thin, major];
}

// ---- shapes ----
//   line {t,x1,y1,x2,y2, bend?:[cx,cy]}      a bent line is a curve pulled toward its bend point
//   rect {t,x,y,w,h,r, rr?:[tl,tr,br,bl]}    rr gives each corner its own rounding (0 = sharp)
//   ell  {t,cx,cy,rx,ry}
//   poly {t,pts:[[x,y]…],closed,smooth, rad?:[r…]}   rad rounds single corners of a straight-edged shape
export const cornersOf = (s) => { const w = Math.abs(s.w), h = Math.abs(s.h), m = Math.min(w, h) / 2; return (Array.isArray(s.rr) ? s.rr : [s.r, s.r, s.r, s.r]).map((v) => r2(Math.max(0, Math.min(+v || 0, m)))); };
// where the curve of a bent line passes at its middle (used to place and drag its handle)
export const bendMid = (s) => (s.bend ? [r2((s.x1 + 2 * s.bend[0] + s.x2) / 4), r2((s.y1 + 2 * s.bend[1] + s.y2) / 4)] : [r2((s.x1 + s.x2) / 2), r2((s.y1 + s.y2) / 2)]);
// a straight-edged shape whose corners can each be rounded by their own amount
function roundedPoly(p, rad, closed) {
  const n = p.length, corner = (i) => {
    const P = p[i], r = +(rad && rad[i]) || 0; if (!r || (!closed && (i === 0 || i === n - 1))) return null;
    const A = p[(i - 1 + n) % n], B = p[(i + 1) % n], v1 = [A[0] - P[0], A[1] - P[1]], v2 = [B[0] - P[0], B[1] - P[1]], l1 = Math.hypot(v1[0], v1[1]), l2 = Math.hypot(v2[0], v2[1]); if (l1 < 1e-6 || l2 < 1e-6) return null;
    const cos = Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / (l1 * l2))), th = Math.acos(cos); if (th > Math.PI - 0.02 || th < 0.02) return null;   // a straight run or a hairpin stays as it is
    const tan = Math.tan(th / 2), d = Math.min(r / tan, l1 / 2, l2 / 2), re = r2(d * tan); if (re < 0.01) return null;
    const cross = (P[0] - A[0]) * (B[1] - P[1]) - (P[1] - A[1]) * (B[0] - P[0]);
    return { a: [r2(P[0] + v1[0] / l1 * d), r2(P[1] + v1[1] / l1 * d)], b: [r2(P[0] + v2[0] / l2 * d), r2(P[1] + v2[1] / l2 * d)], r: re, sweep: cross > 0 ? 1 : 0 };
  };
  const cs = p.map((_, i) => corner(i)), pt = (q) => r2(q[0]) + ' ' + r2(q[1]), seg = (i) => (cs[i] ? `L${pt(cs[i].a)}A${cs[i].r} ${cs[i].r} 0 0 ${cs[i].sweep} ${pt(cs[i].b)}` : `L${pt(p[i])}`);
  let d = 'M' + pt(closed && cs[0] ? cs[0].b : p[0]);
  for (let i = 1; i < n; i++) d += seg(i);
  if (closed) { if (cs[0]) d += `L${pt(cs[0].a)}A${cs[0].r} ${cs[0].r} 0 0 ${cs[0].sweep} ${pt(cs[0].b)}`; d += 'z'; }
  return d;
}
export function shapeD(s) {
  if (s.t === 'line') return s.bend ? `M${r2(s.x1)} ${r2(s.y1)}Q${r2(s.bend[0])} ${r2(s.bend[1])} ${r2(s.x2)} ${r2(s.y2)}` : `M${r2(s.x1)} ${r2(s.y1)}L${r2(s.x2)} ${r2(s.y2)}`;
  if (s.t === 'rect') {
    const x = r2(Math.min(s.x, s.x + s.w)), y = r2(Math.min(s.y, s.y + s.h)), w = r2(Math.abs(s.w)), h = r2(Math.abs(s.h)), [tl, tr, br, bl] = cornersOf(s);
    if (!tl && !tr && !br && !bl) return `M${x} ${y}h${w}v${h}h${-w}z`;
    const arc = (r, dx, dy) => (r ? `a${r} ${r} 0 0 1 ${r2(dx * r)} ${r2(dy * r)}` : '');   // each corner turns clockwise; a radius of 0 is a sharp corner
    return `M${r2(x + tl)} ${y}h${r2(w - tl - tr)}${arc(tr, 1, 1)}v${r2(h - tr - br)}${arc(br, -1, 1)}h${r2(-(w - br - bl))}${arc(bl, -1, -1)}v${r2(-(h - bl - tl))}${arc(tl, 1, -1)}z`;
  }
  if (s.t === 'ell') { const rx = r2(Math.abs(s.rx)), ry = r2(Math.abs(s.ry)); return `M${r2(s.cx - rx)} ${r2(s.cy)}a${rx} ${ry} 0 1 0 ${r2(2 * rx)} 0a${rx} ${ry} 0 1 0 ${r2(-2 * rx)} 0z`; }
  if (s.t === 'poly') {
    const p = s.pts; if (!p || p.length < 2) return '';
    if (!s.smooth || p.length < 3) return Array.isArray(s.rad) && s.rad.some((v) => v > 0) && p.length >= 3 ? roundedPoly(p, s.rad, !!s.closed) : 'M' + p.map((q) => r2(q[0]) + ' ' + r2(q[1])).join('L') + (s.closed ? 'z' : '');
    // a smooth curve through every point (Catmull-Rom, written as cubic curves)
    const n = p.length, at = (i) => (s.closed ? p[((i % n) + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
    let d = `M${r2(p[0][0])} ${r2(p[0][1])}`;
    for (let i = 0; i < (s.closed ? n : n - 1); i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      d += `C${r2(p1[0] + (p2[0] - p0[0]) / 6)} ${r2(p1[1] + (p2[1] - p0[1]) / 6)} ${r2(p2[0] - (p3[0] - p1[0]) / 6)} ${r2(p2[1] - (p3[1] - p1[1]) / 6)} ${r2(p2[0])} ${r2(p2[1])}`; }
    return d + (s.closed ? 'z' : '');
  }
  return '';
}
export function boxOf(s) {
  if (s.t === 'line') { const m = bendMid(s); return [Math.min(s.x1, s.x2, m[0]), Math.min(s.y1, s.y2, m[1]), Math.max(s.x1, s.x2, m[0]), Math.max(s.y1, s.y2, m[1])]; }
  if (s.t === 'rect') return [Math.min(s.x, s.x + s.w), Math.min(s.y, s.y + s.h), Math.max(s.x, s.x + s.w), Math.max(s.y, s.y + s.h)];
  if (s.t === 'ell') return [s.cx - Math.abs(s.rx), s.cy - Math.abs(s.ry), s.cx + Math.abs(s.rx), s.cy + Math.abs(s.ry)];
  const xs = s.pts.map((p) => p[0]), ys = s.pts.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
export function moved(s, dx, dy) {
  if (s.t === 'line') return { ...s, x1: r2(s.x1 + dx), y1: r2(s.y1 + dy), x2: r2(s.x2 + dx), y2: r2(s.y2 + dy), ...(s.bend ? { bend: [r2(s.bend[0] + dx), r2(s.bend[1] + dy)] } : {}) };
  if (s.t === 'rect') return { ...s, x: r2(s.x + dx), y: r2(s.y + dy) };
  if (s.t === 'ell') return { ...s, cx: r2(s.cx + dx), cy: r2(s.cy + dy) };
  return { ...s, pts: s.pts.map((p) => [r2(p[0] + dx), r2(p[1] + dy)]) };
}
// stretch a shape about a fixed point (ax, ay)
export function scaled(s, ax, ay, kx, ky) {
  const X = (x) => r2(ax + (x - ax) * kx), Y = (y) => r2(ay + (y - ay) * ky);
  if (s.t === 'line') return { ...s, x1: X(s.x1), y1: Y(s.y1), x2: X(s.x2), y2: Y(s.y2), ...(s.bend ? { bend: [X(s.bend[0]), Y(s.bend[1])] } : {}) };
  if (s.t === 'rect') { const b = boxOf(s), x1 = X(b[0]), y1 = Y(b[1]), x2 = X(b[2]), y2 = Y(b[3]); return { ...s, x: Math.min(x1, x2), y: Math.min(y1, y2), w: r2(Math.abs(x2 - x1)), h: r2(Math.abs(y2 - y1)) }; }
  if (s.t === 'ell') return { ...s, cx: X(s.cx), cy: Y(s.cy), rx: r2(Math.abs(s.rx * kx)), ry: r2(Math.abs(s.ry * ky)) };
  return { ...s, pts: s.pts.map((p) => [X(p[0]), Y(p[1])]) };
}
// ---- snug fit ----
// the lines other shapes offer to line up with: their edges, middles, line ends and pen points, plus the frame and the middle of the pad
export function snapTargets(shapes, skip) {
  const xs = [2, C, SIZE - 2], ys = [2, C, SIZE - 2];
  shapes.forEach((s, i) => { if (i === skip) return; const b = boxOf(s); xs.push(b[0], (b[0] + b[2]) / 2, b[2]); ys.push(b[1], (b[1] + b[3]) / 2, b[3]);
    if (s.t === 'poly' && s.pts.length <= 24) for (const p of s.pts) { xs.push(p[0]); ys.push(p[1]); } });
  return { xs: [...new Set(xs.map(r2))], ys: [...new Set(ys.map(r2))] };
}
// the nearest of `list` to v within `tol`, or null
export function alignTo(v, list, tol) { let best = null, bd = tol; for (const t of list) { const d = Math.abs(t - v); if (d <= bd) { bd = d; best = t; } } return best; }
// the lines a shape can be lined up by: left, middle, right (and top, middle, bottom)
export const keysOf = (s) => { const b = boxOf(s); return { xs: [b[0], (b[0] + b[2]) / 2, b[2]], ys: [b[1], (b[1] + b[3]) / 2, b[3]] }; };
// the whole drawing, scaled evenly and centred so it fills the frame (2 to 22) exactly
export function fitAll(shapes, lo = 2, hi = SIZE - 2) {
  if (!shapes.length) return shapes;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of shapes) { const b = boxOf(s); x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); }
  const w = x1 - x0, h = y1 - y0, m = Math.max(w, h); if (m < 0.01) return shapes;
  const k = (hi - lo) / m, mid = (lo + hi) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rr = (v) => r2((+v || 0) * k);
  return shapes.map((s) => { let n = moved(scaled(s, cx, cy, k, k), mid - cx, mid - cy);
    if (n.t === 'rect') n = { ...n, r: rr(n.r), ...(Array.isArray(n.rr) ? { rr: n.rr.map(rr) } : {}) };
    if (n.t === 'poly' && Array.isArray(n.rad)) n = { ...n, rad: n.rad.map(rr) };
    return n; });
}
// fewer points for a freehand stroke, keeping its shape (Ramer-Douglas-Peucker)
export function simplify(pts, tol) {
  if (pts.length < 3) return pts.slice();
  const keep = new Array(pts.length).fill(false); keep[0] = keep[pts.length - 1] = true;
  const stack = [[0, pts.length - 1]];
  while (stack.length) { const [a, b] = stack.pop(); let far = -1, best = tol;
    const [ax, ay] = pts[a], [bx, by] = pts[b], len = Math.hypot(bx - ax, by - ay) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((by - ay) * pts[i][0] - (bx - ax) * pts[i][1] + bx * ay - by * ax) / len; if (d > best) { best = d; far = i; } }
    if (far > 0) { keep[far] = true; stack.push([a, far], [far, b]); } }
  return pts.filter((_, i) => keep[i]);
}
// a saved drawing is read back as untrusted data: only known shapes with sane numbers are kept
export function cleanShapes(list) {
  const ok = (...v) => v.every((x) => Number.isFinite(x) && x >= -4 && x <= SIZE + 4), out = [];
  for (const s of Array.isArray(list) ? list.slice(0, MAX_SHAPES) : []) {
    if (!s || typeof s !== 'object') continue;
    const rad = (v) => (Number.isFinite(v) ? Math.max(0, Math.min(12, v)) : 0);
    if (s.t === 'line' && ok(s.x1, s.y1, s.x2, s.y2)) out.push({ t: 'line', x1: s.x1, y1: s.y1, x2: s.x2, y2: s.y2, ...(Array.isArray(s.bend) && s.bend.length === 2 && s.bend.every((v) => Number.isFinite(v) && v >= -30 && v <= SIZE + 30) ? { bend: [s.bend[0], s.bend[1]] } : {}) });
    else if (s.t === 'rect' && ok(s.x, s.y, s.w, s.h) && s.w > 0 && s.h > 0) out.push({ t: 'rect', x: s.x, y: s.y, w: s.w, h: s.h, r: rad(s.r), ...(Array.isArray(s.rr) && s.rr.length === 4 ? { rr: s.rr.map(rad) } : {}) });
    else if (s.t === 'ell' && ok(s.cx, s.cy, s.rx, s.ry) && s.rx > 0 && s.ry > 0) out.push({ t: 'ell', cx: s.cx, cy: s.cy, rx: s.rx, ry: s.ry });
    else if (s.t === 'poly' && Array.isArray(s.pts) && s.pts.length >= 2 && s.pts.length <= 200 && s.pts.every((p) => Array.isArray(p) && p.length === 2 && ok(p[0], p[1]))) out.push({ t: 'poly', pts: s.pts.map((p) => [p[0], p[1]]), closed: !!s.closed, smooth: !!s.smooth, ...(Array.isArray(s.rad) && s.rad.length === s.pts.length ? { rad: s.rad.map(rad) } : {}) });
  }
  return out;
}

const TOOLS = [['select', 'Select'], ['pen', 'Pen'], ['line', 'Line'], ['rect', 'Box'], ['ell', 'Circle'], ['free', 'Freehand']];
const HINT = {
  select: 'Tap a shape to select it. Drag it to move it, or drag a handle to reshape it. Small filled dots round a corner or bend a line.',
  pen: 'Tap to add points. Tap the first point to close the shape, or press Finish.',
  line: 'Drag to draw a straight line.',
  rect: 'Drag to draw a box. Set how round its corners are below.',
  ell: 'Drag to draw a circle or an oval.',
  free: 'Draw freely. The stroke is smoothed when you lift.',
};

// host: an empty element. onUse(shapes) is called with [{d}] when the person presses "Animate this drawing".
export function mountPad(host, { onUse, stored }) {
  const st = { shapes: cleanShapes(stored && stored.shapes), grids: stored && Array.isArray(stored.grids) ? GRIDS.filter((g) => stored.grids.includes(g)) : stored && GRIDS.includes(stored.grid) ? [stored.grid] : ['square'], sel: -1, node: -1, all: true, tool: 'pen', snap: 1, join: true, guides: [], even: true, round: 2, smooth: false, draft: null, undo: [], redo: [] };
  host.innerHTML = `
    <div class="pad-tools" role="group" aria-label="Drawing tools">${TOOLS.map(([k, l]) => `<button type="button" data-pad-tool="${k}" aria-pressed="false">${l}</button>`).join('')}</div>
    <div class="pad-wrap"><svg class="pad-canvas" viewBox="0 0 ${SIZE} ${SIZE}" tabindex="0" role="application" aria-label="Drawing area, 24 by 24 units. Arrow keys move the selected shape; Delete removes it."><g class="pad-grid" aria-hidden="true"></g><g class="pad-layer"></g></svg></div>
    <p class="mk-small pad-hint" data-pad-hint role="status"></p>
    <div class="pad-opts">
      <fieldset class="pad-grids"><legend>Grids (use one, or several together)</legend>
        <label><input type="checkbox" data-pad-grid="square" /> Squares</label><label><input type="checkbox" data-pad-grid="circle" /> Circles</label><label><input type="checkbox" data-pad-grid="tri" /> Triangles</label></fieldset>
      <label>Snap to grid <select data-pad-snap><option value="1">Whole steps</option><option value="0.5">Half steps</option><option value="0">Off</option></select></label>
      <label><input type="checkbox" data-pad-join checked /> Line up with other shapes and the frame</label>
      <label data-pad-for="rect ell"><input type="checkbox" data-pad-even checked /> Keep it even (square / circle)</label>
      <label class="mk-range" data-pad-for="rect poly">Corner rounding <input type="range" min="0" max="8" step="0.5" value="2" data-pad-round /><output>2</output></label>
      <label data-pad-for="rect poly" data-pad-sel><input type="checkbox" data-pad-all checked /> <span data-pad-all-text>All corners together</span></label>
      <label data-pad-for="line" data-pad-sel><button type="button" class="mg-btn" data-pad-straight>Make it straight</button></label>
      <label data-pad-for="pen poly"><input type="checkbox" data-pad-smooth /> Curved (smooth through the points)</label>
      <label data-pad-for="poly"><input type="checkbox" data-pad-closed /> Closed shape</label>
    </div>
    <div class="pad-row">
      <button type="button" class="mg-btn" data-pad-finish hidden>Finish</button>
      <button type="button" class="mg-btn" data-pad-undo>Undo</button><button type="button" class="mg-btn" data-pad-redo>Redo</button>
      <button type="button" class="mg-btn" data-pad-dup>Duplicate</button><button type="button" class="mg-btn" data-pad-del>Delete</button><button type="button" class="mg-btn" data-pad-fit>Fit to frame</button><button type="button" class="mg-btn" data-pad-clear>Clear all</button>
    </div>
    <div class="pad-row"><button type="button" class="mg-btn primary" data-pad-use>Animate this drawing</button><span class="mk-small" data-pad-count></span></div>`;
  const $ = (s) => host.querySelector(s), svg = $('.pad-canvas'), gridG = $('.pad-grid'), layer = $('.pad-layer'), hint = $('[data-pad-hint]');
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches; let touch = coarse, gridKey = null, fresh = -1, freshAt = 0, raf = 0;
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const buzz = () => { try { if (touch && navigator.vibrate) navigator.vibrate(4); } catch (e) {} };
  const save = () => { try { localStorage.setItem('mg-pad', JSON.stringify({ shapes: st.shapes, grids: st.grids })); } catch (e) {} };
  const snapshot = () => { st.undo.push(JSON.stringify(st.shapes)); if (st.undo.length > 100) st.undo.shift(); st.redo.length = 0; };
  const commit = () => { save(); render(); };
  const selShape = () => st.shapes[st.sel] || null;

  function pt(e) { const m = svg.getScreenCTM(); if (!m) return [0, 0]; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y]; }
  const snapPt = (p) => { const q = snapGrids([inside(p[0]), inside(p[1])], st.grids, st.snap); return [inside(q[0]), inside(q[1])]; };
  // snug fit: a point is pulled onto a line of another shape (or the frame) when that is nearer than the grid crossing
  const TOL = 0.6;
  // on the circle and triangle grids a point must stay on a crossing, so there the grid always wins and the guide lines only show
  const free = () => !st.snap || !st.grids.length, pulls = () => st.join && (free() || st.grids.every((g) => g === 'square'));
  function snug(raw, skip) {
    const q = snapPt(raw); if (!pulls()) return q; const t = snapTargets(st.shapes, skip);
    const ax = alignTo(raw[0], t.xs, TOL), ay = alignTo(raw[1], t.ys, TOL);
    if (ax !== null && (free() || Math.abs(ax - raw[0]) <= Math.abs(q[0] - raw[0]) + 1e-9)) q[0] = ax;
    if (ay !== null && (free() || Math.abs(ay - raw[1]) <= Math.abs(q[1] - raw[1]) + 1e-9)) q[1] = ay;
    return q;
  }
  // the guide lines to show: where the thing being drawn or dragged sits exactly on a line of another shape, the frame or the middle
  function guide(keys, skip) {
    const was = st.guides.length; st.guides = [];
    if (st.join && keys) { const t = snapTargets(st.shapes, skip);
      for (const x of keys.xs) if (t.xs.some((v) => Math.abs(v - x) < 0.011)) st.guides.push(['x', r2(x)]);
      for (const y of keys.ys) if (t.ys.some((v) => Math.abs(v - y) < 0.011)) st.guides.push(['y', r2(y)]); }
    if (st.guides.length > was) buzz();
  }
  const el = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); (parent || layer).appendChild(n); return n; };

  // the points a selected shape can be reshaped by: [x, y, id]. c = resize corner, p = line end, n = point of a pen shape,
  // r = rounding of one box corner (sits inside the corner), b = the bend of a line (sits on the middle of the curve)
  const R_IN = 1.3, SGN = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  function handles(s) {
    if (s.t === 'line') { const m = bendMid(s); return [[s.x1, s.y1, 'p0'], [s.x2, s.y2, 'p1'], [m[0], m[1], 'b']]; }
    if (s.t === 'poly' && s.pts.length <= 24) return s.pts.map((p, i) => [p[0], p[1], 'n' + i]);
    const b = boxOf(s), out = [[b[0], b[1], 'c0'], [b[2], b[1], 'c1'], [b[2], b[3], 'c2'], [b[0], b[3], 'c3']];
    if (s.t === 'rect' && b[2] - b[0] >= 3 && b[3] - b[1] >= 3) cornersOf(s).forEach((r, i) => out.push([out[i][0] + SGN[i][0] * (r + R_IN), out[i][1] + SGN[i][1] * (r + R_IN), 'r' + i]));
    return out;
  }
  // rounding of the selected shape: one corner, or all of them
  const canRound = (s) => s && (s.t === 'rect' || (s.t === 'poly' && !s.smooth && s.pts.length >= 3));
  function radiusOf(s) { if (!canRound(s)) return 0; const list = s.t === 'rect' ? cornersOf(s) : s.pts.map((_, i) => +(s.rad && s.rad[i]) || 0); return st.all || st.node < 0 || st.node >= list.length ? Math.max(...list) : list[st.node]; }
  function withRadius(s, v, only) {
    const n = s.t === 'rect' ? 4 : s.pts.length, cur = s.t === 'rect' ? (Array.isArray(s.rr) ? s.rr.slice() : [s.r || 0, s.r || 0, s.r || 0, s.r || 0]) : Array.from({ length: n }, (_, i) => +(s.rad && s.rad[i]) || 0);
    const one = only !== undefined ? only : (st.all || st.node < 0 || st.node >= n ? -1 : st.node);
    for (let i = 0; i < n; i++) if (one < 0 || one === i) cur[i] = v;
    return s.t === 'rect' ? { ...s, rr: cur, r: Math.max(...cur) } : { ...s, rad: cur };
  }
  const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };   // while a finger or pointer moves, draw once per frame
  function render() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    const gk = st.grids.join(); if (gk !== gridKey) { gridKey = gk; gridG.textContent = '';   // the grid is only redrawn when it changes
      for (const k of st.grids) { const [thin, major] = gridLines(k); el('path', { d: thin, class: 'g-' + k }, gridG); el('path', { d: major, class: 'major g-' + k }, gridG); }
      el('rect', { x: 2, y: 2, width: 20, height: 20, rx: 0.6, class: 'pad-safe' }, gridG); }
    layer.textContent = '';
    for (const [axis, v] of st.guides) el('path', { d: axis === 'x' ? `M${v} 0V${SIZE}` : `M0 ${v}H${SIZE}`, class: 'pad-guide' });
    const age = now() - freshAt;
    st.shapes.forEach((s, i) => { const d = shapeD(s); if (!d) return;
      if (i === st.sel && st.tool === 'select') el('path', { d, class: 'pad-halo' });
      const n = el('path', { d, class: 'pad-shape' + (i === st.sel ? ' on' : '') + (i === fresh && age < 260 ? ' new' : '') });
      if (i === fresh && age < 260) n.style.animationDelay = -Math.round(age) + 'ms';   // the pad is redrawn often: the settle carries on from where it was
      el('path', { d, class: 'pad-hit', 'data-i': i }); });
    if (st.draft) { const d = shapeD(st.draft); if (d) el('path', { d, class: 'pad-shape draft' });
      if (st.draft.t === 'poly' && st.tool === 'pen') st.draft.pts.slice(0, st.draft.live ? -1 : undefined).forEach((p, i) => el('circle', { cx: p[0], cy: p[1], r: i === 0 ? 0.55 : 0.35, class: 'pad-node' + (i === 0 ? ' first' : '') })); }
    const s = selShape(); if (s && st.tool === 'select') handles(s).forEach(([x, y, id]) => { const small = id[0] === 'r' || id === 'b', on = !st.all && +id.slice(1) === st.node && (id[0] === 'r' || id[0] === 'n' || id[0] === 'c');
      const held = drag && drag.kind === 'handle' && drag.h === id;
      if (held) el('circle', { cx: x, cy: y, r: 1.25, class: 'pad-press' });
      if (touch) el('circle', { cx: x, cy: y, r: small ? 0.85 : 1.05, class: 'pad-grab', 'data-h': id });   // a finger-sized target around each handle
      el('circle', { cx: x, cy: y, r: (small ? 0.42 : 0.6) * (held ? 1.2 : 1), class: 'pad-handle' + (small ? ' fine' : '') + (on ? ' on' : '') + (held ? ' held' : ''), 'data-h': id }); });
    if (st.cursor) el('circle', { cx: st.cursor[0], cy: st.cursor[1], r: 0.22, class: 'pad-cursor' });
    host.querySelectorAll('[data-pad-tool]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.padTool === st.tool ? 'true' : 'false'));
    const kind = st.tool === 'select' ? (s ? (s.t === 'poly' ? 'poly' : s.t) : '') : st.tool;
    const picked = !!s && st.tool === 'select';
    host.querySelectorAll('[data-pad-for]').forEach((n) => { n.hidden = !n.dataset.padFor.split(' ').includes(kind) || (n.hasAttribute('data-pad-sel') && !picked) || (kind === 'poly' && n.querySelector('[data-pad-round],[data-pad-all]') && (!picked || !canRound(s))); });
    $('[data-pad-all-text]').textContent = st.all ? 'All corners together' : st.node >= 0 ? 'All corners together (off: changing corner ' + (st.node + 1) + ')' : 'All corners together (off: tap a corner to choose it)';
    $('[data-pad-all]').checked = st.all; $('[data-pad-straight]').disabled = !(s && s.t === 'line' && s.bend);
    if (s && st.tool === 'select') { if (canRound(s)) { const v = radiusOf(s); $('[data-pad-round]').value = v; $('[data-pad-round]').nextElementSibling.textContent = v ? String(v) : 'sharp'; }
      if (s.t === 'poly') { $('[data-pad-smooth]').checked = !!s.smooth; $('[data-pad-closed]').checked = !!s.closed; } }
    else { $('[data-pad-round]').value = st.round; $('[data-pad-round]').nextElementSibling.textContent = st.round ? String(st.round) : 'sharp'; $('[data-pad-smooth]').checked = st.smooth; }
    $('[data-pad-finish]').hidden = !(st.tool === 'pen' && st.draft);
    $('[data-pad-undo]').disabled = !st.undo.length; $('[data-pad-redo]').disabled = !st.redo.length;
    $('[data-pad-dup]').disabled = $('[data-pad-del]').disabled = !s; $('[data-pad-clear]').disabled = $('[data-pad-fit]').disabled = !st.shapes.length; $('[data-pad-use]').disabled = !st.shapes.length;
    $('[data-pad-count]').textContent = st.shapes.length ? st.shapes.length + (st.shapes.length === 1 ? ' shape. It becomes one part you can move on its own.' : ' shapes. Each becomes a part you can move on its own.') : 'Nothing drawn yet.';
  }
  const say = (t) => { hint.textContent = t; };
  function setTool(t) { finishPen(); st.tool = t; st.cursor = null; st.guides = []; if (t !== 'select') st.sel = -1; say(HINT[t]); render(); }
  function add(s) { if (st.shapes.length >= MAX_SHAPES) { say('That is the most shapes one icon can hold (' + MAX_SHAPES + '). Delete one to add another.'); return false; } snapshot(); st.shapes.push(s); st.sel = -1; fresh = st.shapes.length - 1; freshAt = now(); return true; }
  function finishPen(close) {
    const d = st.draft; if (!d || d.t !== 'poly' || st.tool !== 'pen') { st.draft = null; return; }
    const pts = d.live ? d.pts.slice(0, -1) : d.pts; st.draft = null;
    if (pts.length >= 2) { if (add({ t: 'poly', pts, closed: !!close && pts.length >= 3, smooth: st.smooth })) say('Shape added. Keep drawing, or press "Animate this drawing".'); }
    commit();
  }

  // ---- pointer: one gesture at a time ----
  let drag = null;
  svg.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return; e.preventDefault(); svg.focus({ preventScroll: true });
    if ((e.pointerType === 'touch') !== touch && e.pointerType) touch = e.pointerType === 'touch' || (coarse && e.pointerType !== 'mouse');
    const raw = pt(e), p = st.tool === 'select' ? snapPt(raw) : snug(raw, -1);
    if (st.tool === 'select') {
      const h = e.target.getAttribute && e.target.getAttribute('data-h'), hit = e.target.getAttribute && e.target.getAttribute('data-i');
      if (h && selShape()) { if (h !== 'b' && h[0] !== 'p') { st.node = +h.slice(1); } drag = { kind: 'handle', h, from: JSON.parse(JSON.stringify(selShape())), start: p, raw, changed: false }; render(); }
      else if (hit !== null && hit !== undefined) { if (+hit !== st.sel) st.node = -1; st.sel = +hit; drag = { kind: 'move', from: JSON.parse(JSON.stringify(selShape())), start: p, raw, changed: false }; render(); }
      else { st.sel = -1; render(); return; }
    } else if (st.tool === 'pen') {
      if (!st.draft) st.draft = { t: 'poly', pts: [p, p.slice()], closed: false, smooth: st.smooth, live: true };
      else { const pts = st.draft.pts, first = pts[0], last = pts[pts.length - 2];
        if (pts.length > 3 && Math.hypot(p[0] - first[0], p[1] - first[1]) < 0.75) { finishPen(true); return; }
        if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.05) { finishPen(false); return; }   // tapping the last point again ends the line
        pts[pts.length - 1] = p; pts.push(p.slice()); if (pts.length > 61) { finishPen(false); return; } }
      buzz(); render(); return;
    } else if (st.tool === 'free') { drag = { kind: 'free', pts: [[r2(inside(raw[0])), r2(inside(raw[1]))]] }; st.draft = { t: 'poly', pts: drag.pts, closed: false, smooth: false };
    } else { drag = { kind: 'make', start: p }; }
    try { svg.setPointerCapture(e.pointerId); } catch (x) {}
  });
  function shapeFrom(a, b) {
    let w = b[0] - a[0], h = b[1] - a[1];
    if (st.tool === 'line') return { t: 'line', x1: a[0], y1: a[1], x2: b[0], y2: b[1] };
    if (st.even) { const m = Math.max(Math.abs(w), Math.abs(h)); w = (w < 0 ? -1 : 1) * m; h = (h < 0 ? -1 : 1) * m; }
    const x = Math.min(a[0], a[0] + w), y = Math.min(a[1], a[1] + h); w = Math.abs(w); h = Math.abs(h);
    return st.tool === 'rect' ? { t: 'rect', x, y, w, h, r: st.round } : { t: 'ell', cx: r2(x + w / 2), cy: r2(y + h / 2), rx: r2(w / 2), ry: r2(h / 2) };
  }
  svg.addEventListener('pointermove', (e) => {
    const raw = pt(e), point = !drag || drag.kind === 'make' || (drag.kind === 'handle' && (drag.h[0] === 'p' || drag.h[0] === 'n' || drag.h[0] === 'c')), p = point && st.tool !== 'free' ? snug(raw, drag && drag.kind === 'handle' ? st.sel : -1) : snapPt(raw);
    if (!drag) { if (st.tool === 'pen' && st.draft && st.draft.live) { st.draft.pts[st.draft.pts.length - 1] = p; guide({ xs: [p[0]], ys: [p[1]] }, -1); later(); }
      else if (st.tool !== 'select' && st.tool !== 'free' && e.pointerType === 'mouse') { st.cursor = p; guide({ xs: [p[0]], ys: [p[1]] }, -1); later(); } return; }
    if (drag.kind === 'free') { const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const ev of evs.length ? evs : [e]) { const w = pt(ev), q = [r2(inside(w[0])), r2(inside(w[1]))], l = drag.pts[drag.pts.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 0.15 && drag.pts.length < 600) drag.pts.push(q); } later(); return; }
    if (drag.kind === 'make') { st.draft = shapeFrom(drag.start, p); guide(keysOf(st.draft), -1); later(); return; }
    let dx = p[0] - drag.start[0], dy = p[1] - drag.start[1]; const fine = drag.kind === 'handle' && (drag.h[0] === 'r');
    if (drag.kind === 'move' && pulls()) { // snug fit while moving: an edge or the middle of the shape settles onto a line of another shape when that is nearer than the grid
      const rx = raw[0] - drag.raw[0], ry = raw[1] - drag.raw[1], k = keysOf(drag.from), t = snapTargets(st.shapes, st.sel);
      const pull = (keys, list, rd, gd) => { let best = null, bd = TOL; for (const v of keys) { const a = alignTo(v + rd, list, bd); if (a !== null) { bd = Math.abs(a - v - rd); best = a - v; } } return best !== null && (free() || Math.abs(best - rd) <= Math.abs(gd - rd) + 1e-9) ? r2(best) : gd; };
      dx = pull(k.xs, t.xs, rx, dx); dy = pull(k.ys, t.ys, ry, dy); }
    if (fine ? Math.hypot(raw[0] - drag.raw[0], raw[1] - drag.raw[1]) < 0.15 && !drag.changed : !dx && !dy && !drag.changed) return;
    if (!drag.changed) { snapshot(); drag.changed = true; }
    let s = drag.from;
    if (drag.kind === 'move') s = moved(s, dx, dy);
    else if (drag.h[0] === 'p') s = drag.h === 'p0' ? { ...s, x1: p[0], y1: p[1] } : { ...s, x2: p[0], y2: p[1] };
    else if (drag.h === 'b') { // the curve is pulled so that its middle passes under the pointer; back near the straight middle it becomes straight again
      const mx = (s.x1 + s.x2) / 2, my = (s.y1 + s.y2) / 2; s = { ...s }; delete s.bend;
      if (Math.hypot(p[0] - mx, p[1] - my) >= 0.4) s.bend = [r2(2 * p[0] - mx), r2(2 * p[1] - my)]; }
    else if (drag.h[0] === 'r') { // rounding of a box corner: how far the pointer is pulled in from that corner
      const b = boxOf(s), c = +drag.h[1], cx = c === 0 || c === 3 ? b[0] : b[2], cy = c < 2 ? b[1] : b[3], lim = Math.min(b[2] - b[0], b[3] - b[1]) / 2;
      const v = Math.max(0, Math.min(lim, Math.round(((Math.abs(raw[0] - cx) + Math.abs(raw[1] - cy)) / 2 - R_IN) * 2) / 2));
      s = withRadius(s, v, st.all ? undefined : c); if (st.all) s = withRadius(s, v, -1); }
    else if (drag.h[0] === 'n') { const pts = s.pts.map((q) => q.slice()); pts[+drag.h.slice(1)] = p; s = { ...s, pts }; }
    else { const b = boxOf(s), c = +drag.h[1], ax = c === 0 || c === 3 ? b[2] : b[0], ay = c < 2 ? b[3] : b[1], ox = c === 0 || c === 3 ? b[0] : b[2], oy = c < 2 ? b[1] : b[3];
      let kx = (ox - ax) ? (p[0] - ax) / (ox - ax) : 1, ky = (oy - ay) ? (p[1] - ay) / (oy - ay) : 1;
      if (Math.abs(kx) < 0.02 || Math.abs(ky) < 0.02) return;
      if (st.even && (s.t === 'rect' || s.t === 'ell')) { const k = Math.max(Math.abs(kx), Math.abs(ky)); kx = (kx < 0 ? -1 : 1) * k; ky = (ky < 0 ? -1 : 1) * k; }
      s = scaled(s, ax, ay, kx, ky); }
    st.shapes[st.sel] = s; guide(fine || drag.h === 'b' ? null : drag.kind === 'handle' && (drag.h[0] === 'p' || drag.h[0] === 'n') ? { xs: [p[0]], ys: [p[1]] } : keysOf(s), st.sel); later();
  });
  const up = () => {
    if (!drag) return; const d = drag; drag = null; st.guides = [];
    if (d.kind === 'make') { const s = st.draft; st.draft = null; const b = s ? boxOf(s) : null; if (s && (b[2] - b[0] > 0.2 || b[3] - b[1] > 0.2) && (s.t === 'line' || (b[2] - b[0] > 0.2 && b[3] - b[1] > 0.2))) add(s); commit(); }
    else if (d.kind === 'free') { st.draft = null; let pts = simplify(d.pts, 0.28);
      if (st.snap && pts.length >= 2) { pts[0] = snapPt(pts[0]); pts[pts.length - 1] = snapPt(pts[pts.length - 1]); }
      const b = pts.length >= 2 ? boxOf({ t: 'poly', pts }) : null; if (b && (b[2] - b[0] > 0.3 || b[3] - b[1] > 0.3)) add({ t: 'poly', pts, closed: false, smooth: pts.length > 2 }); commit(); }
    else { if (d.changed) save(); render(); }
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('pointerleave', () => { if (st.cursor) { st.cursor = null; st.guides = []; render(); } });
  svg.addEventListener('dblclick', (e) => { if (st.tool === 'pen' && st.draft) { e.preventDefault(); const d = st.draft; d.pts.splice(-2, 1); finishPen(false); } });

  // ---- buttons and keys ----
  host.querySelectorAll('[data-pad-tool]').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.padTool)));
  $('[data-pad-snap]').addEventListener('change', (e) => { st.snap = +e.target.value; });
  const NAME = { square: 'squares', circle: 'circles', tri: 'triangles' };
  host.querySelectorAll('[data-pad-grid]').forEach((c) => { c.checked = st.grids.includes(c.dataset.padGrid);
    c.addEventListener('change', () => { st.grids = GRIDS.filter((g) => host.querySelector('[data-pad-grid="' + g + '"]').checked); st.cursor = null; save(); render();
      say(!st.grids.length ? 'No grid: points go exactly where you put them.' : st.grids.length === 1 ? 'Points snap to the ' + NAME[st.grids[0]] + ' grid.' : 'Points snap to the nearest crossing of the ' + st.grids.map((g) => NAME[g]).join(' and ') + ' grids.'); }); });
  $('[data-pad-even]').addEventListener('change', (e) => { st.even = e.target.checked; });
  $('[data-pad-join]').addEventListener('change', (e) => { st.join = e.target.checked; st.guides = []; render(); say(st.join ? 'Shapes settle against each other, the frame and the middle. A coloured line shows when they line up.' : 'Shapes no longer line up with each other on their own.'); });
  $('[data-pad-fit]').addEventListener('click', () => { if (!st.shapes.length) return; finishPen(false); const next = fitAll(st.shapes); if (JSON.stringify(next) === JSON.stringify(st.shapes)) { say('The drawing already fills the frame.'); return; } snapshot(); st.shapes = next; fresh = -1; commit(); say('The drawing now fills the frame, edge to edge. Undo puts it back.'); });
  $('[data-pad-round]').addEventListener('input', (e) => { const v = +e.target.value; e.target.nextElementSibling.textContent = String(v); const s = selShape();
    if (canRound(s) && st.tool === 'select') { if (!st.rounding) { snapshot(); st.rounding = true; } st.shapes[st.sel] = withRadius(s, v); commit(); } else st.round = v; });
  $('[data-pad-round]').addEventListener('change', () => { st.rounding = false; });
  $('[data-pad-all]').addEventListener('change', (e) => { st.all = e.target.checked; render(); say(st.all ? 'The rounding slider changes every corner.' : 'Tap a corner of the selected shape, then set its rounding. Each corner can be different: sharp on one side, round on another.'); });
  $('[data-pad-straight]').addEventListener('click', () => { const s = selShape(); if (s && s.t === 'line' && s.bend) { snapshot(); const c = { ...s }; delete c.bend; st.shapes[st.sel] = c; commit(); } });
  $('[data-pad-smooth]').addEventListener('change', (e) => { const s = selShape(); if (s && s.t === 'poly' && st.tool === 'select') { snapshot(); st.shapes[st.sel] = { ...s, smooth: e.target.checked }; commit(); } else { st.smooth = e.target.checked; if (st.draft) { st.draft.smooth = st.smooth; render(); } } });
  $('[data-pad-closed]').addEventListener('change', (e) => { const s = selShape(); if (s && s.t === 'poly' && s.pts.length >= 3) { snapshot(); st.shapes[st.sel] = { ...s, closed: e.target.checked }; commit(); } });
  $('[data-pad-finish]').addEventListener('click', () => finishPen(false));
  const undo = () => { if (st.draft) { st.draft = null; render(); return; } if (!st.undo.length) return; st.redo.push(JSON.stringify(st.shapes)); st.shapes = JSON.parse(st.undo.pop()); st.sel = -1; commit(); };
  const redo = () => { if (!st.redo.length) return; st.undo.push(JSON.stringify(st.shapes)); st.shapes = JSON.parse(st.redo.pop()); st.sel = -1; commit(); };
  const del = () => { if (!selShape()) return; snapshot(); st.shapes.splice(st.sel, 1); st.sel = -1; commit(); };
  $('[data-pad-undo]').addEventListener('click', undo); $('[data-pad-redo]').addEventListener('click', redo); $('[data-pad-del]').addEventListener('click', del);
  $('[data-pad-dup]').addEventListener('click', () => { const s = selShape(); if (!s) return; const c = moved(JSON.parse(JSON.stringify(s)), 1, 1); if (add(c)) { st.sel = st.shapes.length - 1; st.tool = 'select'; } commit(); });
  $('[data-pad-clear]').addEventListener('click', () => { if (!st.shapes.length) return; snapshot(); st.shapes = []; st.sel = -1; st.draft = null; commit(); say('Cleared. Undo brings it back.'); });
  $('[data-pad-use]').addEventListener('click', () => { finishPen(false); const out = st.shapes.map((s) => ({ d: shapeD(s) })).filter((x) => x.d); if (out.length) onUse(out); });
  svg.addEventListener('keydown', (e) => {
    const s = selShape(), step = st.snap || 0.5, k = e.key;
    if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'z') { e.preventDefault(); (e.shiftKey ? redo : undo)(); return; }
    if (k === 'Escape') { if (st.draft) { st.draft = null; render(); } else if (s) { st.sel = -1; render(); } return; }
    if (k === 'Enter' && st.tool === 'pen' && st.draft) { e.preventDefault(); finishPen(false); return; }
    if ((k === 'Delete' || k === 'Backspace') && s) { e.preventDefault(); del(); return; }
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[k];
    if (mv && s && st.tool === 'select') { e.preventDefault(); snapshot(); st.shapes[st.sel] = moved(s, mv[0], mv[1]); commit(); }
  });
  say(HINT[st.tool]); render();
  // a drawing from outside the pad (the AI chat): it can be undone on the pad like any other step
  function setShapes(list) { finishPen(false); snapshot(); st.shapes = cleanShapes(list); st.sel = -1; st.tool = 'select'; fresh = -1; say(HINT.select); commit(); }
  return { shapes: () => st.shapes.slice(), setTool, setShapes };
}
