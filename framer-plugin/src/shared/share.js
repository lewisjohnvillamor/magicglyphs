// Share links for icons made in the icon maker. The whole icon travels inside the link (after the #), so nothing is
// uploaded or stored on a server. Everything read back from a link is treated as untrusted and checked before use.
// every sound setting the maker writes, with the range the runtime accepts
const SOUND_RANGE = { volume: [0, 2], pitch: [-24, 24], speed: [0.5, 2], tone: [-1, 1], pan: [0, 1], space: [0, 1], move: [0, 1], delay: [0, 2000], echo: [0, 1], attack: [0, 1] };
export const MAX_KEYS = 64;         // keyframes in one track: a motion drawn by hand for three seconds has about 60
const PROPS = ['tx', 'ty', 'r', 's', 'sx', 'sy'];
export const MAX_LINK = 6000;       // characters of icon data in a link: longer ones get cut by chat apps
const fin = Number.isFinite, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const okPath = (x) => typeof x === 'string' && x.length > 0 && x.length < 40000 && /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]*$/.test(x);
const okColor = (x) => typeof x === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(x);   // a flag's own colours
const slug = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

// keeps only what an icon can contain; throws when it is not icon data
export function cleanIcon(ic, checkSynth) {
  if (!ic || typeof ic !== 'object' || !Array.isArray(ic.L) || !ic.L.length || ic.L.length > 200) throw new Error('bad');
  const ids = new Set();
  const L = ic.L.map((l) => {
    if (!l || !/^[A-Za-z0-9_-]{1,40}$/.test(String(l.i)) || !Array.isArray(l.p) || !l.p.length || l.p.length > 60 || !l.p.every((q) => q && okPath(q.d))) throw new Error('bad');
    ids.add(String(l.i));
    return { i: String(l.i), k: ['c', 'o', 'i', 'd', 'f', 'k'].includes(l.k) ? l.k : 'c', p: l.p.map((q) => ({ d: q.d, ...(Array.isArray(q.r) && q.r.length === 3 && q.r.every(fin) ? { r: q.r.map((v) => clamp(v, -1080, 1080)) } : {}), ...(okColor(q.f) ? { f: q.f } : {}) })), ...(okPath(l.b) ? { b: l.b } : {}) };
  });
  const A = (Array.isArray(ic.A) ? ic.A : []).slice(0, 64).filter((a) => a && typeof a.l === 'string' && a.l.length < 2000 && a.l.split(/\s+/).every((id) => ids.has(id)) && PROPS.includes(a.p)
      && Array.isArray(a.k) && a.k.length > 0 && a.k.length <= MAX_KEYS && a.k.every((k) => Array.isArray(k) && k.length === 2 && k.every(fin)) && fin(a.st) && fin(a.d))
    .map((a) => ({ l: a.l, p: a.p, k: a.k.map(([t, v]) => [clamp(Math.round(t), 0, 4000), clamp(v, a.p === 'r' ? -1440 : -24, a.p === 'r' ? 1440 : 24)]), st: clamp(a.st, 20, 2000), d: clamp(a.d, 2, 40),
      ...(Array.isArray(a.o) && a.o.length === 2 && a.o.every(fin) ? { o: a.o.map((v) => clamp(v, -24, 48)) } : {}), ...(fin(a.from) ? { from: clamp(a.from, -1440, 1440) } : {}) }));
  const out = { n: slug(ic.n) || 'shared-icon', c: 'custom', t: '', s: typeof ic.s === 'string' && /^[a-z0-9-]{1,30}$/.test(ic.s) ? ic.s : 'tap', L, A };
  if (fin(ic.w)) out.w = clamp(ic.w, 0.5, 4);
  if (ic.S && typeof ic.S === 'object') { const S = {}; for (const k in SOUND_RANGE) if (fin(ic.S[k])) S[k] = clamp(ic.S[k], SOUND_RANGE[k][0], SOUND_RANGE[k][1]);
    if (ic.S.custom && ic.S.custom.synth && checkSynth) { const c = checkSynth({ synth: ic.S.custom.synth }); if (c) S.custom = c; }
    out.S = S; }
  return out;
}

const b64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = (s) => { const t = atob(s.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };
async function pipe(bytes, stream, max) {
  const r = new Blob([bytes]).stream().pipeThrough(stream).getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (max && n > max) { r.cancel(); throw new Error('big'); } parts.push(value); }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
}

// icon -> text for a link. A recorded sound is too large for a link, so it is left out (dropped: true).
export async function packShare(ic) {
  const c = JSON.parse(JSON.stringify(ic)); let dropped = false;
  delete c.t; delete c.c;
  if (c.S && c.S.custom && c.S.custom.src) { delete c.S.custom; dropped = true; if (c.s === 'custom') c.s = 'tap'; }
  // anything the reader would refuse is found here, so the sender is told instead of the receiver getting less
  let lost = 0; try { lost = (c.A || []).length - cleanIcon(c).A.length; } catch (e) { throw new Error('bad'); }
  const text = '1.' + b64(await pipe(new TextEncoder().encode(JSON.stringify(c)), new CompressionStream('deflate-raw')));
  return { text, dropped, lost, fits: text.length <= MAX_LINK };
}
// text from a link -> a checked icon; throws a plain message when the link is damaged
export async function readShare(text, checkSynth) {
  if (typeof DecompressionStream === 'undefined') throw new Error('This browser is too old to open share links. Try a current version of Chrome, Edge, Firefox or Safari.');
  try {
    if (typeof text !== 'string' || !/^1\.[A-Za-z0-9_-]{8,12000}$/.test(text)) throw new Error('bad');
    const json = new TextDecoder().decode(await pipe(unb64(text.slice(2)), new DecompressionStream('deflate-raw'), 400000));
    return cleanIcon(JSON.parse(json), checkSynth);
  } catch (e) { throw new Error('This share link is incomplete or damaged. Ask for it to be copied again.'); }
}
// the drawing only, as one string: used to tell whether an icon is one of the paid library drawings
export const drawingOf = (ic) => ic.L.map((l) => l.p.map((p) => p.d).join(' ')).join('|');
// ---- recognising a drawing by its shape, so a library drawing is still recognised after it was exported and imported
// again (which rewrites every number in it). `lines` is one list of [x, y] points per stroke, 9 points each.
export const strokeCount = (ic) => ic.L.reduce((n, l) => n + l.p.reduce((m, p) => m + (p.d.match(/[Mm]/g) || []).length, 0), 0);
export function shapeSig(lines) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const l of lines) for (const [x, y] of l) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
  const k = Math.max(x1 - x0, y1 - y0) || 1;
  return lines.map((l) => l.map(([x, y]) => [(x - x0) / k, (y - y0) / k]));
}
export function sameShape(a, b, tol = 0.035) {
  if (a.length !== b.length || !a.length) return false;
  const used = new Array(b.length).fill(false), near = (s, t, rev) => s.every((p, i) => { const q = t[rev ? t.length - 1 - i : i]; return Math.abs(p[0] - q[0]) <= tol && Math.abs(p[1] - q[1]) <= tol; });
  for (const s of a) { let hit = -1; for (let j = 0; j < b.length && hit < 0; j++) if (!used[j] && b[j].length === s.length && (near(s, b[j], false) || near(s, b[j], true))) hit = j; if (hit < 0) return false; used[hit] = true; }
  return true;
}
