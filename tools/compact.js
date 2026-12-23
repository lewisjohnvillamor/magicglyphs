// Compact icon data (format mg-c1): the same icons in about a third less space, read by the runtime's register().
// Each icon becomes [name, sound, layers, animations, sound settings?, other fields?]; a layer [id, kind, paths, filled shape?], a path its d string
// (or [d, rotate, fill]), an animation [layers, property, keys, stiffness, damping, origin?, from?].
// Motion is untouched: keyframes, stiffness, damping and origins keep their values. Numbers are kept to 3 decimals (1/1000 of the
// 24-unit grid), which only trims floating-point noise such as 4.725000000000001; path text loses the spaces it does not need.
// Sound settings and any other fields are kept exactly. Tags and categories are search data, not drawing data: they are dropped unless keepSearch is set.
'use strict';
const PATH_KEYS = new Set(['d', 'r', 'f']), LAYER_KEYS = new Set(['i', 'k', 'p', 'b']), ANIM_KEYS = new Set(['l', 'p', 'k', 'st', 'd', 'o', 'from']);
const SKIP = new Set(['n', 's', 'L', 'A', 'S']);

function num(v) { return +(+v).toFixed(3); }
function short(v) { let t = String(num(v)); if (t.startsWith('0.')) t = t.slice(1); else if (t.startsWith('-0.')) t = '-' + t.slice(2); return t; }
// numbers to 3 decimals without leading zeros, and only the separators the path grammar needs
function minPath(d) {
  let out = '', prevNum = false, prevDot = false;
  for (const tok of String(d).match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || []) {
    if (/[a-zA-Z]/.test(tok)) { out += tok; prevNum = false; continue; }
    const t = short(tok);
    // a number needs a space before it unless it starts with '-', or starts with '.' right after a number that already has a '.'
    if (prevNum && !(t[0] === '-' || (t[0] === '.' && prevDot))) out += ' ';
    out += t; prevNum = true; prevDot = t.includes('.');
  }
  return out;
}
function deep(v) { return Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : typeof v === 'number' ? num(v) : v; }
function check(o, keys, what, name) { for (const k of Object.keys(o)) if (!keys.has(k)) throw new Error(`compact: ${name} has an unknown ${what} field "${k}"`); }

function pack(data, opts) {
  opts = opts || {};
  const icons = data.icons || data;
  return { f: 'mg-c1', i: icons.map((ic) => {
    const L = ic.L.map((l) => { check(l, LAYER_KEYS, 'layer', ic.n); const row = [l.i, l.k, l.p.map((p) => { check(p, PATH_KEYS, 'path', ic.n); const d = minPath(p.d); return p.r || p.f ? [d, p.r ? p.r.map(num) : 0, p.f || 0] : d; })]; if (l.b) row.push(minPath(l.b)); return row; });
    const A = (ic.A || []).map((a) => { check(a, ANIM_KEYS, 'animation', ic.n); const r = [a.l, a.p, deep(a.k), num(a.st), num(a.d)]; if (a.o || a.from !== undefined) r.push(a.o ? a.o.map(num) : 0); if (a.from !== undefined) r.push(num(a.from)); return r; });
    const o = [ic.n, ic.s || 0, L, A];
    const rest = {};
    for (const k of Object.keys(ic)) if (!SKIP.has(k) && (opts.keepSearch || (k !== 't' && k !== 'c'))) rest[k] = ic[k];
    if (ic.S || Object.keys(rest).length) o.push(ic.S || 0);
    if (Object.keys(rest).length) o.push(rest);
    return o;
  }) };
}
module.exports = { pack, minPath };

if (require.main === module) {
  const fs = require('fs'), [inp, out, flag] = process.argv.slice(2);
  if (!inp || !out) { console.error('usage: node tools/compact.js icons.json icons.compact.json [--keep-search]'); process.exit(1); }
  const packed = pack(JSON.parse(fs.readFileSync(inp, 'utf8')), { keepSearch: flag === '--keep-search' });
  fs.writeFileSync(out, JSON.stringify(packed));
  console.log(`${packed.i.length} icons -> ${out}`);
}
