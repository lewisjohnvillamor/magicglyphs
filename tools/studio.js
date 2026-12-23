// What an assistant needs to work on an icon together with a person: read one back, change it, and wire live states to an
// app's own status words. No file access and no Node modules, so the hosted MCP server uses the same code.
'use strict';
const r2 = (v) => Math.round(v * 100) / 100, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const PROPS = ['tx', 'ty', 'r', 's', 'sx', 'sy'], LIMIT = { tx: 8, ty: 8, r: 1080, s: 1.5, sx: 1.5, sy: 1.5 };
const WORD = { tx: 'moves sideways', ty: 'moves up and down', r: 'turns', s: 'grows and shrinks', sx: 'stretches sideways', sy: 'stretches up and down' };

// points along an arc command, by its centre (the usual SVG sums)
function arc(x, y, p, ex, ey, at) {
  let rx = Math.abs(p[0]), ry = Math.abs(p[1]); if (!rx || !ry || (x === ex && y === ey)) return; const f = p[2] * Math.PI / 180, c = Math.cos(f), s = Math.sin(f), dx = (x - ex) / 2, dy = (y - ey) / 2, u = c * dx + s * dy, v = -s * dx + c * dy;
  const g = u * u / (rx * rx) + v * v / (ry * ry); if (g > 1) { rx *= Math.sqrt(g); ry *= Math.sqrt(g); }
  const q = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * v * v - ry * ry * u * u) / (rx * rx * v * v + ry * ry * u * u))) * (p[3] === p[4] ? -1 : 1), cu = q * rx * v / ry, cv = -q * ry * u / rx, cx = c * cu - s * cv + (x + ex) / 2, cy = s * cu + c * cv + (y + ey) / 2;
  const a0 = Math.atan2((v - cv) / ry, (u - cu) / rx); let da = Math.atan2((-v - cv) / ry, (-u - cu) / rx) - a0; if (p[4] && da < 0) da += 2 * Math.PI; if (!p[4] && da > 0) da -= 2 * Math.PI;
  for (let i = 1; i < 16; i++) { const t = a0 + da * i / 16; at(cx + rx * Math.cos(t) * c - ry * Math.sin(t) * s, cy + rx * Math.cos(t) * s + ry * Math.sin(t) * c); }
}
// box around a path: end points, control points and points along arcs. Close enough to say where a part is and to place a pivot.
function box(d) {
  const NUM = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 }; let x = 0, y = 0, sx = 0, sy = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const at = (a, b) => { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); };
  for (const m of String(d).matchAll(/([MLHVCSQTAZ])([^MLHVCSQTAZ]*)/gi)) {
    const rel = m[1] === m[1].toLowerCase(), C = m[1].toUpperCase(); if (C === 'Z') { x = sx; y = sy; continue; }
    let v; if (C === 'A') { v = []; for (const a of m[2].matchAll(/\s*,?\s*(\d*\.?\d+)\s*,?\s*(\d*\.?\d+)\s*,?\s*(-?\d*\.?\d+)\s*,?\s*([01])\s*,?\s*([01])\s*,?\s*(-?\d*\.?\d+(?:e-?\d+)?)\s*,?\s*(-?\d*\.?\d+(?:e-?\d+)?)/gi)) v.push(...a.slice(1).map(Number)); } else v = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/gi) || []).map(Number);
    const n = NUM[C];
    for (let i = 0; i + n <= v.length; i += n) { const p = v.slice(i, i + n), X = rel ? x : 0, Y = rel ? y : 0;
      if (C === 'H') x = X + p[0]; else if (C === 'V') y = Y + p[0];
      else if (C === 'A') { const ex = X + p[5], ey = Y + p[6]; arc(x, y, p, ex, ey, at); x = ex; y = ey; }
      else { for (let k = 0; k < n - 2; k += 2) at(X + p[k], Y + p[k + 1]); x = X + p[n - 2]; y = Y + p[n - 1]; }
      if (C === 'M' && i === 0) { sx = x; sy = y; } at(x, y); }
  }
  return x1 < x0 ? [0, 0, 24, 24] : [r2(x0), r2(y0), r2(x1), r2(y1)];
}
const layerBox = (l) => l.p.map((p) => box(p.d)).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
function where(b) { const x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2, v = y < 9 ? 'top' : y > 15 ? 'bottom' : '', h = x < 9 ? 'left' : x > 15 ? 'right' : ''; return v || h ? [v, h].filter(Boolean).join(' ') : 'centre'; }
const KIND = { c: 'closed line shape', o: 'open line', i: 'inner detail', d: 'dot or filled detail', f: 'filled shape', k: 'shape in front' };

// one entry per part: where it is, what it is, and how it moves now
function describe(ic) {
  return ic.L.map((l) => { const b = layerBox(l), mine = ic.A.filter((a) => a.l.split(/\s+/).includes(l.i));
    return { part: l.i, kind: KIND[l.k] || 'shape', where: where(b), box: b, moves: mine.length ? [...new Set(mine.map((a) => WORD[a.p]))].join(', ') : 'still' }; });
}
// the icon at rest, as plain SVG to look at. `state` is not drawn here.
function svg(ic, size) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' + (size || 96) + '" height="' + (size || 96) + '" fill="none" stroke="currentColor" stroke-width="' + (ic.w || 2) + '" stroke-linecap="round" stroke-linejoin="round">'
    + ic.L.map((l) => l.p.map((p) => '<path d="' + esc(p.d) + '"' + (p.r ? ' transform="rotate(' + p.r.map(Number).join(' ') + ')"' : '') + (l.k === 'f' || l.k === 'd' ? ' fill="' + (p.f ? esc(p.f) : 'currentColor') + '" stroke="none"' : '') + '/>').join('')).join('') + '</svg>';
}

// a motion written by an assistant, checked the way the icon maker checks one
function track(m, L) {
  const ids = L.map((l) => l.i); if (!m || typeof m !== 'object') return null;
  const ls = [...new Set(String(m.l || m.part || '').split(/[\s,]+/))].filter((x) => ids.includes(x)); if (!ls.length || !PROPS.includes(m.p) || !Array.isArray(m.k)) return null;
  const k = m.k.filter((x) => Array.isArray(x) && x.length >= 2 && isFinite(x[0]) && isFinite(x[1])).slice(0, 12)
    .map(([t, v]) => [Math.round(clamp(+t, 0, 3000)), r2(clamp(+v, m.p === 'r' ? -LIMIT.r : m.p[0] === 's' ? -1 : -LIMIT[m.p], LIMIT[m.p]))]).sort((a, b) => a[0] - b[0]);
  if (!k.length || k.every((q) => q[1] === 0)) return null; const z = k[k.length - 1]; if (z[1] !== 0 && !(m.p === 'r' && z[1] % 360 === 0)) k.push([z[0] + 200, 0]);
  const o = { l: ls.join(' '), p: m.p, k, st: Math.round(clamp(isFinite(m.st) && m.st !== null ? +m.st : 180, 20, 900)), d: r2(clamp(isFinite(m.d) && m.d !== null ? +m.d : 9, 2, 20)) };
  if (m.p[0] !== 't') { if (Array.isArray(m.o) && isFinite(m.o[0]) && isFinite(m.o[1])) o.o = [r2(clamp(+m.o[0], -12, 36)), r2(clamp(+m.o[1], -12, 36))];
    else { const B = L.filter((l) => ls.includes(l.i)).map(layerBox); o.o = [r2((Math.min(...B.map((b) => b[0])) + Math.max(...B.map((b) => b[2]))) / 2), r2((Math.min(...B.map((b) => b[1])) + Math.max(...B.map((b) => b[3]))) / 2)]; } }
  return o;
}
const num = (v, a, b) => (v === undefined || v === null || !isFinite(v) ? 1 : clamp(+v, a, b));
function retime(a, x) {
  const amt = num(x.amount, .2, 2.5), bnc = num(x.bounce, .4, 2.5), sp = Math.min(num(x.speed, .4, 2.5), Math.sqrt(2000 / Math.max(20, a.st))), dl = clamp(isFinite(x.delay) ? +x.delay : 0, 0, 2000);
  const cap = (v) => r2(clamp(v, a.p === 'r' ? -LIMIT.r : a.p[0] === 's' ? -.95 : -LIMIT[a.p], LIMIT[a.p])), spin = a.p === 'r' && a.k.some((q) => q[1] !== 0 && q[1] % 360 === 0);
  let k = a.k.map(([t, v]) => [Math.round(t / sp), spin ? v : cap(v * amt)]); if (dl) k = [[0, a.from || 0], ...k.map(([t, v]) => [t + dl, v])];
  const o = { ...a, k, st: Math.max(20, Math.round(a.st * sp * sp)), d: r2(clamp(a.d * sp / bnc, 2, 40)) }; if (a.from !== undefined && !spin) o.from = cap(a.from * amt); return o;
}
// ops: {name, sound, amount, speed, bounce, parts:[{part, amount, speed, bounce, delay, still}], motions:[...], remove_parts:[...]}
// Returns a new icon and a plain list of what changed; throws with a message that says what to fix.
function edit(icon, ops) {
  ops = ops || {}; const ic = JSON.parse(JSON.stringify(icon)), did = [], ids = () => ic.L.map((l) => l.i);
  const need = (p) => { if (!ids().includes(p)) throw new Error('There is no part "' + p + '". Parts: ' + ids().join(', ') + '.'); };
  if (ops.remove_parts && ops.remove_parts.length) { ops.remove_parts.forEach(need); const gone = new Set(ops.remove_parts); if (gone.size >= ic.L.length) throw new Error('An icon needs at least one part.');
    ic.L = ic.L.filter((l) => !gone.has(l.i)); ic.A = ic.A.map((a) => ({ ...a, l: a.l.split(/\s+/).filter((x) => !gone.has(x)).join(' ') })).filter((a) => a.l); did.push('removed ' + [...gone].join(', ')); }
  if (ops.motions && ops.motions.length) { const T = ops.motions.map((m) => track(m, ic.L)); const bad = T.findIndex((t) => !t);
    if (bad >= 0) throw new Error('Motion ' + (bad + 1) + ' could not be used. It needs "l" naming parts (' + ids().join(', ') + '), "p" (tx, ty, r, s, sx or sy) and keyframes "k" like [[0,2],[170,0]], ending at 0.');
    const re = new Set(T.flatMap((t) => t.l.split(' '))); ic.A = ic.A.map((a) => ({ ...a, l: a.l.split(/\s+/).filter((x) => !re.has(x)).join(' ') })).filter((a) => a.l).concat(T); did.push('new motion for ' + [...re].join(', ')); }
  const all = ['amount', 'speed', 'bounce'].filter((k) => isFinite(ops[k]) && ops[k] !== null && +ops[k] !== 1); if (all.length) { ic.A = ic.A.map((a) => retime(a, { amount: ops.amount, speed: ops.speed, bounce: ops.bounce })); did.push(all.map((k) => k + ' × ' + ops[k]).join(', ')); }
  for (const x of ops.parts || []) { need(x.part); const out = [];
    for (const a of ic.A) { const l = a.l.split(/\s+/); if (!l.includes(x.part)) { out.push(a); continue; } const rest = l.filter((q) => q !== x.part); if (rest.length) out.push({ ...a, l: rest.join(' ') }); if (!x.still) out.push(retime({ ...a, l: x.part }, x)); }
    ic.A = out; did.push(x.part + (x.still ? ' stays still' : ': ' + (['amount', 'speed', 'bounce', 'delay'].filter((k) => x[k] !== undefined).map((k) => k + ' ' + x[k]).join(', ') || 'unchanged'))); }
  if (ops.sound) { ic.s = String(ops.sound); if (ic.S) { delete ic.S.custom; } did.push('sound: ' + ic.s); }
  if (ops.name) { ic.n = String(ops.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || ic.n; did.push('name: ' + ic.n); }
  if (!ic.A.length) throw new Error('Nothing would move any more. Keep at least one part moving.');
  if (ic.A.length > 64) throw new Error('That is more motion than an icon can hold.');
  return { icon: ic, changes: did };
}
// the part after # in a share, play or icon maker link, or a bare code; '' when there is none
function linkCode(t) { const m = String(t || '').trim().match(/(?:^|[#&](?:i|shared)=)(1\.[A-Za-z0-9_-]{8,12000})(?:$|[^A-Za-z0-9_-])/); return m ? m[1] : ''; }

// ---- live states ----
const GROUP = [
  ['failed', /fail|err|reject|denied|abort|cancel|timeout|timedout|crash|broken|invalid|declin|exhaust|unhealthy/],
  ['done', /^(ok|yes|true|live|merged|passed?|paid|sent|saved|ready|closed|healthy|200)$|done|success|succeed|complete|finish|resolved|approved|deployed|delivered|published|fulfilled/],
  ['waiting', /wait|queue|pend|schedul|hold|paus|draft|await|created|requested|not.?started|block|todo|backlog|review/],
  ['working', /work|run|load|process|progress|stream|think|generat|build|deploying|sync|upload|download|fetch|sending|saving|active|start|busy|retry|execut|tool|compil|install/],
];
function stateFor(word) { const w = String(word).replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase().trim(); for (const [s, re] of GROUP) if (re.test(w)) return s; return null; }
const FRAMEWORKS = ['html', 'react', 'vue'];
// o: {icon, framework, statuses:[...], label}. Returns {map, unknown, code}
function states(o) {
  const icon = o.icon || 'terminal', words = (o.statuses || []).map(String).slice(0, 40), map = {}, unknown = [], label = String(o.label || icon.replace(/-/g, ' ')).replace(/["'`<>{}\\]/g, '').slice(0, 60);
  for (const w of words) { const s = stateFor(w); if (s) map[w] = s; else { map[w] = 'idle'; unknown.push(w); } }
  const same = !words.length || words.every((w) => map[w] === w), table = 'const STATE = ' + JSON.stringify(map, null, 2).replace(/"([A-Za-z_$][\w$]*)":/g, '$1:') + ';\n', v = same ? 'status' : 'STATE[status]';
  const code = o.framework === 'react' ? `import { MagicGlyph, register } from 'magic-glyphs/react';\nimport icon from 'magic-glyphs/icons/${icon}';   // paid icons: npx magic-glyphs add ${icon} --format react\nregister([icon]);\n\n${same ? '' : table + '\n'}export function JobIcon({ status }) {\n  return <MagicGlyph name="${icon}" state={${same ? v : v + " ?? 'idle'"}} sound label="${label}" />;\n}\n`
    : o.framework === 'vue' ? `<script setup>\nimport { MagicGlyph, register } from 'magic-glyphs/vue';\nimport icon from 'magic-glyphs/icons/${icon}';   // paid icons: npx magic-glyphs add ${icon} --format vue\nregister([icon]);\ndefineProps({ status: String });\n${same ? '' : table}</script>\n\n<template>\n  <MagicGlyph name="${icon}" :state="${same ? v : v + " ?? 'idle'"}" sound label="${label}" />\n</template>\n`
    : `<magic-glyph id="job" name="${icon}" sound label="${label}"></magic-glyph>\n<script>\n${same ? '' : '  ' + table.trim().replace(/\n/g, '\n  ') + '\n'}  function show(status) { document.getElementById('job').setAttribute('state', ${same ? v : v + " || 'idle'"}); }\n</script>\n`;
  return { map, unknown, code };
}
const STATES_ABOUT = 'waiting: dashed and breathing. working: a light runs along the lines, with a quiet tick that stops by itself. done: a tick is drawn in, with a chime. failed: a cross and a shake. Anything else (idle) is the plain icon. Works on every icon in all 28 styles, needs magic-glyphs 0.22 or newer. Sound plays only with the sound attribute and after the visitor\'s first click.';

// ---- ready-made requests, shown by assistants as prompts or slash commands ----
const PROMPTS = [
  { name: 'animate_my_app', title: 'Add animated icons to my app', description: 'Find every button, link and menu item, and give each a fitting icon and sound.', arguments: [{ name: 'where', description: 'File or folder, e.g. src/components', required: false }],
    text: (a) => `Add Magic Glyphs animated icons to ${a.where || 'this project'}. For each screen, call icons_for_ui with its code, check two or three of the picks with preview_icon, and tell me the plan in a short list first. Prefer free icons unless I have a licence. Keep labels for screen readers, and turn sound on only for actions people take, such as send, delete and pay.` },
  { name: 'show_job_progress', title: 'Show progress with live icons', description: 'Use live states (waiting, working, done, failed) for jobs, uploads or AI agent steps.', arguments: [{ name: 'what', description: 'What runs, e.g. "file uploads" or "agent steps"', required: false }],
    text: (a) => `Show the progress of ${a.what || 'the background jobs in this project'} with Magic Glyphs live states. Find the status values the code already uses, call live_states with them, pick a fitting icon for each kind of job with search_icons, and wire it in.` },
  { name: 'draw_an_icon', title: 'Draw a new animated icon', description: 'Draw an icon that does not exist yet, with its own motion and sound.', arguments: [{ name: 'idea', description: 'What it should show', required: true }],
    text: (a) => `Draw a Magic Glyphs animated icon of ${a.idea || 'my idea'}. First check with search_icons that the library does not already have it. Then read icon_drawing_guide, call draw_icon, look at the preview, fix anything uneven, and give me the play link and the icon maker link.` },
  { name: 'improve_my_icon', title: 'Improve an icon I made', description: 'Paste an icon maker or share link and say what to change.', arguments: [{ name: 'link', description: 'The magicglyphs.com link', required: true }, { name: 'change', description: 'What to change', required: false }],
    text: (a) => `Open this Magic Glyphs icon with open_icon: ${a.link || '(link)'}\n${a.change ? 'Change it like this: ' + a.change + '.' : 'Tell me what would make it move better.'} Use edit_icon, and give me the new play link and icon maker link.` },
  { name: 'switch_icon_set', title: 'Switch to Magic Glyphs', description: 'Move a project from Lucide, Heroicons, Font Awesome and others.', arguments: [{ name: 'folder', description: 'Project folder', required: false }],
    text: (a) => `Move ${a.folder || 'this project'} from its current icon set to Magic Glyphs with migrate_icons. Show me the plan first, with any icon that has no good match, and change files only after I agree.` },
];
module.exports = { box, describe, svg, edit, linkCode, stateFor, states, STATES_ABOUT, FRAMEWORKS, PROMPTS };
