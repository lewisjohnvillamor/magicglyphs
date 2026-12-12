// The icon maker's AI chat: the model draws an icon (as drawing-pad shapes) and writes and changes its motion, over several turns.
import { cleanShapes, shapeD, boxOf as shapeBox } from './draw-pad.js';
// The model is the user's own: their API key goes from their browser straight to the provider they picked.
// Nothing here trusts the answer: cleanMotion() keeps only well-formed motions for parts that exist, inside safe ranges.

export const PROVIDERS = {
  anthropic: { label: 'Anthropic (Claude)', model: 'claude-sonnet-5-5', hint: 'sk-ant-…' },
  openai: { label: 'OpenAI', model: 'gpt-6.2-sol', hint: 'sk-…' },
  google: { label: 'Google (Gemini)', model: 'gemini-3.7-flash', hint: 'AIza…' },
  openrouter: { label: 'OpenRouter (many models)', model: 'openrouter/auto', hint: 'sk-or-…' },
};
const PROPS = ['tx', 'ty', 'r', 's', 'sx', 'sy'];
const LIMIT = { tx: 8, ty: 8, r: 1080, s: 1.5, sx: 1.5, sy: 1.5 };
const r2 = (n) => Math.round(n * 100) / 100;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

const SYSTEM = `You write motion for small animated icons. The icon is drawn on a 24 by 24 grid (x to the right, y down) and is made of named parts. You return motion for those parts as JSON and nothing else.

A motion moves one or more parts with a spring:
{"l":"partId otherPartId","p":"r","k":[[0,18],[130,-13],[260,0]],"st":170,"d":6,"o":[12,4]}
- "l": one or more part ids, separated by spaces. Use only the ids you are given.
- "p": what changes. "tx" and "ty" slide in grid units. "r" turns in degrees, clockwise. "s" scales evenly; "sx" and "sy" scale one axis. Scale values are offsets from normal size: -1 shrinks to nothing, 0.2 is 120%.
- "k": keyframes [[time in ms, value]]. At each time the part starts springing toward that value. Every value is an offset from the resting pose, so the last keyframe must be 0 (a turn may instead end on a multiple of 360).
- "st": spring stiffness, 40 to 400. Higher is faster. "d": damping, 5 to 14. Lower is bouncier.
- "o": the pivot [x,y] for "r", "s", "sx" and "sy". Pick a real pivot from the part boxes: a hinge, the base, or the centre.

How to make it good:
- Give each part one job. A part may have two motions only if "p" differs.
- Start with a small move the other way, go past the target slightly, then settle.
- Let parts go one after another, 40 to 120 ms apart, with the main part first.
- Keep it short: everything settled by about 800 ms. Keep the icon inside the grid: slides of 4 units or less.
- If the request is vague, pick the motion that fits what the icon is.

Answer with exactly this JSON shape:
{"motions":[ ... ],"sound":"one name from the sound list, or an empty string","note":"one short plain sentence saying what moves"}`;

// layers: [{id, kind, box:[x0,y0,x1,y1], d}]
export function motionBrief(layers, soundNames, ask, iconName) {
  const parts = layers.map((l) => `- ${l.id}: ${l.kind}, box ${l.box.map(r2).join(' ')}, path ${String(l.d).slice(0, 260)}`).join('\n');
  const user = `${iconName ? 'The icon is called "' + iconName + '".\n' : ''}Parts (id: kind, box as x0 y0 x1 y1, path):\n${parts}\n\nSounds you may pick from: ${soundNames.slice(0, 140).join(', ')}\n\nWhat the motion should be: ${String(ask).slice(0, 400)}`;
  return { system: SYSTEM, user };
}

// text: the model's answer. boxes: {partId: [x0,y0,x1,y1]}. Returns {A, sound, note} or throws an Error with a plain message.
function readJson(text) {
  const raw = String(text || ''), a = raw.indexOf('{'), b = raw.lastIndexOf('}');
  if (a < 0 || b <= a) { const x = new Error('The model did not answer with a motion. Try again, or word it differently.'); x.unread = true; throw x; }
  const body = raw.slice(a, b + 1);
  try { return JSON.parse(body); } catch (e) { /* models now and then add a comment or a trailing comma: forgive those two */ }
  try { return JSON.parse(body.replace(/^\s*\/\/.*$/gm, '').replace(/,\s*([}\]])/g, '$1')); } catch (e) { const x = new Error('The model\'s answer could not be read. Try again.'); x.unread = true; throw x; }
}
export function cleanMotion(text, boxes, soundNames) { return motionFrom(readJson(text), boxes, soundNames, true); }
function motionFrom(data, boxes, soundNames, need) {
  const list = Array.isArray(data.motions) ? data.motions : Array.isArray(data.A) ? data.A : [];
  const ids = new Set(Object.keys(boxes)), used = new Set(), A = [];
  for (const m of list.slice(0, 32)) {
    if (!m || typeof m !== 'object' || !PROPS.includes(m.p) || !Array.isArray(m.k)) continue;
    const ls = [...new Set(String(m.l || '').split(/\s+/))].filter((id) => ids.has(id) && !used.has(id + '|' + m.p));
    if (!ls.length) continue;
    let k = m.k.filter((x) => Array.isArray(x) && x.length >= 2 && isFinite(x[0]) && isFinite(x[1])).slice(0, 8)
      .map(([t, v]) => [Math.round(clamp(+t, 0, 2000)), r2(clamp(+v, m.p === 'r' ? -LIMIT.r : m.p[0] === 's' ? -1 : -LIMIT[m.p], LIMIT[m.p]))]).sort((x, y) => x[0] - y[0]);
    if (!k.length) continue;
    const last = k[k.length - 1], rests = last[1] === 0 || (m.p === 'r' && last[1] % 360 === 0);
    if (!rests) k.push([Math.min(2200, last[0] + 200), 0]);
    if (k.every(([, v]) => v === 0)) continue;
    const out = { l: ls.join(' '), p: m.p, k, st: Math.round(clamp(isFinite(m.st) ? +m.st : 180, 20, 900)), d: r2(clamp(isFinite(m.d) ? +m.d : 9, 2, 20)) };
    if (m.p !== 'tx' && m.p !== 'ty') {
      const o = Array.isArray(m.o) && m.o.length >= 2 && isFinite(m.o[0]) && isFinite(m.o[1]) ? m.o : null;
      if (o) out.o = [r2(clamp(+o[0], -12, 36)), r2(clamp(+o[1], -12, 36))];
      else { const bs = ls.map((id) => boxes[id]); out.o = [r2((Math.min(...bs.map((x) => x[0])) + Math.max(...bs.map((x) => x[2]))) / 2), r2((Math.min(...bs.map((x) => x[1])) + Math.max(...bs.map((x) => x[3]))) / 2)]; }
    }
    ls.forEach((id) => used.add(id + '|' + m.p)); A.push(out);
  }
  if (!A.length && need) throw new Error('The model did not return a motion this icon can use. Try again, or name the parts you want to move.');
  const sound = typeof data.sound === 'string' && soundNames.includes(data.sound) ? data.sound : '';
  const note = typeof data.note === 'string' ? data.note.replace(/[<>]/g, '').slice(0, 320) : '';
  return { A, sound, note };
}

const withPic = (brief) => (brief.image ? [{ type: 'text', text: brief.user }, { type: 'image_url', image_url: { url: 'data:image/png;base64,' + brief.image } }] : brief.user);
// Sends the request from this browser to the chosen provider with the user's own key. Resolves with the answer text.
export function askModel(provider, key, model, brief, fetchFn) {
  const f = fetchFn || fetch, m = model || PROVIDERS[provider].model;
  // a success that is not JSON (a proxy's HTML page, say) gets a plain message, not a parser error
  const body = (r) => r.json().catch(() => { throw new Error('The provider sent an answer this page could not read. Try again.'); });
  const fail = (r) => r.json().catch(() => ({})).then((d) => {
    const why = (d.error && (d.error.message || d.error)) || '';
    const msg = r.status === 401 || r.status === 403 ? 'The provider did not accept that key.' : r.status === 404 ? 'The provider does not know the model "' + m + '". Check the model name.'
      : r.status === 429 ? 'The provider says this key is over its limit or out of credit.' : 'The provider answered ' + r.status + '.';
    throw new Error(msg + (why && typeof why === 'string' ? ' (' + why.slice(0, 140) + ')' : ''));
  });
  if (provider === 'anthropic') {
    return f('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model: m, max_tokens: 4000, system: brief.system, messages: [{ role: 'user', content: brief.image ? [{ type: 'image', source: { type: 'base64', media_type: 'image/png', data: brief.image } }, { type: 'text', text: brief.user }] : brief.user }] }) })
      .then((r) => r.ok ? body(r) : fail(r)).then((d) => (d.content || []).filter((c) => c.type === 'text').map((c) => c.text).join(''));
  }
  if (provider === 'openai') {
    return f('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
      body: JSON.stringify({ model: m, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: brief.system }, { role: 'user', content: withPic(brief) }] }) })
      .then((r) => r.ok ? body(r) : fail(r)).then((d) => { if (d.error && !d.choices) throw new Error('The provider answered with an error.' + (d.error.message ? ' (' + String(d.error.message).slice(0, 140) + ')' : '')); return (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) || ''; });
  }
  if (provider === 'google') {
    // the key travels in a header, never in the address
    return f('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: brief.system }] }, contents: [{ role: 'user', parts: brief.image ? [{ inlineData: { mimeType: 'image/png', data: brief.image } }, { text: brief.user }] : [{ text: brief.user }] }], generationConfig: { responseMimeType: 'application/json' } }) })
      .then((r) => r.ok ? body(r) : (r.status === 400 ? r.json().catch(() => ({})).then((d) => { if (/API key/i.test((d.error && d.error.message) || '')) throw new Error('The provider did not accept that key.'); throw new Error('The provider answered 400.' + (d.error && d.error.message ? ' (' + String(d.error.message).slice(0, 140) + ')' : '')); }) : fail(r)))
      .then((d) => ((d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || []).map((x) => x.text || '').join(''));
  }
  if (provider === 'openrouter') {
    return f('https://openrouter.ai/api/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
      body: JSON.stringify({ model: m, messages: [{ role: 'system', content: brief.system }, { role: 'user', content: withPic(brief) }] }) })
      .then((r) => r.ok ? body(r) : fail(r)).then((d) => { if (d.error && !d.choices) throw new Error('The provider answered with an error.' + (d.error.message ? ' (' + String(d.error.message).slice(0, 140) + ')' : '')); return (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) || ''; });
  }
  return Promise.reject(new Error('Pick a provider.'));
}

// ---- the chat ----
const DRAW = `You can also draw the icon. A drawing is a list of shapes on the same 24 by 24 grid; each shape becomes one part, with ids p0, p1, p2… in the order you list them. Lines are 1.75 units wide with round ends, like every icon in the library.
Shapes:
{"t":"line","x1":5,"y1":12,"x2":19,"y2":12}                  a straight line; add "bend":[x,y] to curve it toward that point
{"t":"rect","x":4,"y":6,"w":16,"h":12,"r":2}                 a box; "r" rounds every corner, or "rr":[topLeft,topRight,bottomRight,bottomLeft] rounds each one
{"t":"ell","cx":12,"cy":12,"rx":8,"ry":8}                    a circle or an oval
{"t":"poly","pts":[[4,20],[12,4],[20,20]],"closed":true}     straight edges through the points; "smooth":true makes one smooth curve through them; "rad":[r…] rounds single corners
How to draw well:
- Keep everything between 2 and 22. Leave at least 1.5 units between lines that run side by side, and do not draw details smaller than 1.5 units.
- Use few shapes (2 to 8): a clear silhouette first, then one or two details. Simple and recognisable beats detailed.
- Add "detail":true to small marks that sit inside another shape (a lens, a door, a window, an eye), so they stay visible as lines when the icon is filled solid.
- Make shapes that should move on their own separate shapes (a bell's clapper, a mug's steam), and draw them in the order they should move.
- Shapes may touch but must not cross through each other: a chimney stops at the roof line, a handle starts at the side of the mug.
- Holes, windows and dots are at least 2.5 units across; small marks like smoke or sparkles are simple lines or curves at least 3 units long, never zig-zags.
- Prefer symmetry, whole and half grid numbers, and rounded corners of 1 to 3 for a friendly look.`;
const CHAT = SYSTEM.replace('You write motion for small animated icons.', 'You are the assistant inside an icon maker. You draw small icons and write their motion.')
  .replace(/Answer with exactly this JSON shape:[\s\S]*$/, '') + `
${DRAW}

Examples of the house style, drawn from Magic Glyphs' own free icons. Match their proportions, spacing and corner rounding:

Person: a coffee mug with steam that rises
You: {"plan":"Rounded cup with a curved handle; two short steam curls above that rise one after the other while the cup gives a small rock.","draw":[{"t":"poly","pts":[[5,9],[16,9],[16,19.5],[5,19.5]],"closed":true,"rad":[0,0,4,4]},{"t":"line","x1":16,"y1":10.5,"x2":16,"y2":15.5,"bend":[21,13]},{"t":"line","x1":8.5,"y1":3.5,"x2":8.5,"y2":6.5,"bend":[7.3,5]},{"t":"line","x1":12.5,"y1":3.5,"x2":12.5,"y2":6.5,"bend":[11.3,5]}],"motions":[{"l":"p0 p1","p":"r","k":[[0,-5],[200,2],[400,0]],"st":140,"d":7,"o":[10.5,19.5]},{"l":"p2","p":"ty","k":[[0,-2.6],[460,0]],"st":38,"d":6},{"l":"p2","p":"tx","k":[[0,0.9],[230,-0.6],[460,0]],"st":60,"d":6},{"l":"p3","p":"ty","k":[[130,-2.6],[590,0]],"st":38,"d":6},{"l":"p3","p":"tx","k":[[130,-0.9],[360,0.6],[590,0]],"st":60,"d":6}],"sound":"rise","name":"coffee","note":"…"}

Person: a bell that rings
You: {"plan":"One closed shape for the dome-topped body with a flared rim, and a small clapper below; the bell swings from the top and the clapper swings a beat later, the other way.","draw":[{"t":"poly","pts":[[4.5,18],[6,16],[6,5],[18,5],[18,16],[19.5,18]],"closed":true,"rad":[0,0,6,6,0,0]},{"t":"line","x1":10,"y1":20.5,"x2":14,"y2":20.5,"bend":[12,23]}],"motions":[{"l":"p0","p":"r","k":[[0,18],[130,-13],[260,8],[390,-4],[520,0]],"st":170,"d":6,"o":[12,4]},{"l":"p1","p":"r","k":[[50,32],[180,-24],[310,14],[440,-6],[570,0]],"st":170,"d":6,"o":[12,16]}],"sound":"bell","name":"bell","note":"…"}

Person: a camera
You: {"plan":"Wide body with rounded corners and a raised top for the shutter, one big round lens in the middle marked as a detail; the lens blinks while the body dips.","draw":[{"t":"poly","pts":[[3,6.5],[7.5,6.5],[9,4.5],[15,4.5],[16.5,6.5],[21,6.5],[21,20],[3,20]],"closed":true,"rad":[2,0,0,0,0,2,2,2]},{"t":"ell","cx":12,"cy":13,"rx":3.5,"ry":3.5,"detail":true}],"motions":[{"l":"p1","p":"s","k":[[0,-0.45],[110,0.14],[260,0]],"st":320,"d":11,"o":[12,13]},{"l":"p0 p1","p":"ty","k":[[0,0.7],[120,-0.2],[260,0]],"st":300,"d":11}],"sound":"click","name":"camera","note":"…"}

Person: a padlock that locks
You: {"plan":"Rounded body with a keyhole line as a detail, and a shackle on top; the shackle drops into the body, then the body gives a small bump.","draw":[{"t":"poly","pts":[[8,11],[8,4],[16,4],[16,11]],"closed":false,"rad":[0,4,4,0]},{"t":"rect","x":5,"y":11,"w":14,"h":10,"r":2},{"t":"line","x1":12,"y1":15,"x2":12,"y2":17,"detail":true}],"motions":[{"l":"p0","p":"ty","k":[[0,-3],[200,0.5],[330,0]],"st":200,"d":8},{"l":"p1 p2","p":"ty","k":[[210,1.3],[300,-0.2],[430,0]],"st":260,"d":9}],"sound":"click","name":"lock","note":"…"}

Each turn, read the request and change only what it asks for:
- To draw a new icon or change the drawing, return "draw" with the whole drawing (every shape, not only the changed ones). Then also return "motions" for its parts, unless the person asked for no motion.
- To change only the motion, leave "draw" out and return "motions" for the current parts. A follow-up such as "bouncier" or "slower" changes the motion you gave last; keep the rest of it.
- If a request is not about drawing or motion, answer in "note" and return neither.

Answer with exactly this JSON shape, and nothing else:
{"plan":"first, one or two sentences: the silhouette, the parts and what moves","draw":[ ...shapes, or leave this out... ],"motions":[ ... ],"sound":"one name from the sound list, or an empty string","name":"a short lowercase name for a new drawing, with dashes","note":"one or two short plain sentences for the person"}`;

// state: {parts:[{id,kind,box,d}], motion:[...] or null, drawing:[shapes] or null, name}. history: [{me, ai}] oldest first.
export function chatBrief(state, history, ask, soundNames) {
  const parts = state.parts.length ? state.parts.map((l) => `- ${l.id}: ${l.kind}, box ${l.box.map(r2).join(' ')}, path ${String(l.d).slice(0, 200)}`).join('\n') : '(nothing yet: the icon is empty)';
  const past = history.slice(-6).map((h) => `Person: ${String(h.me).slice(0, 300)}\nYou: ${String(h.ai).slice(0, 300)}`).join('\n');
  const user = (state.name ? 'The icon is called "' + state.name + '".\n' : '')
    + 'Current parts (id: kind, box as x0 y0 x1 y1, path):\n' + parts + '\n'
    + (state.drawing ? '\nThe current drawing, as shapes (p0, p1… in this order):\n' + JSON.stringify(state.drawing).slice(0, 4000) + '\n' : '')
    + (state.motion && state.motion.length ? '\nThe current motion:\n' + JSON.stringify(state.motion).slice(0, 3000) + '\n' : '')
    + '\nSounds you may pick from: ' + soundNames.slice(0, 140).join(', ') + '\n'
    + (past ? '\nThe conversation so far:\n' + past + '\n' : '')
    + '\nThe person now says: ' + String(ask).slice(0, 600);
  return { system: CHAT, user };
}

// The model's answer, checked. ctx: {boxes:{id:box}, sounds}. Returns {draw:[shapes]|null, A:[motions], sound, note, name}.
// A drawing is checked shape by shape like a saved one, and its motions are checked against the new parts.
export function cleanReply(text, ctx) {
  const data = readJson(text);
  if (data.ok === true && !Array.isArray(data.draw) && !Array.isArray(data.motions)) return { ok: true, draw: null, details: null, A: [], sound: '', note: '', name: '' };
  let draw = null, details = null, boxes = ctx.boxes;
  if (Array.isArray(data.draw) && data.draw.length) {
    // each shape is checked on its own, so the detail marks stay with the right shapes
    draw = []; details = [];
    for (const raw of data.draw.slice(0, 24)) { const c = cleanShapes([raw])[0]; if (c && shapeD(c)) { draw.push(c); details.push(!!(raw && raw.detail === true)); } }
    if (!draw.length) throw new Error('The model\'s drawing could not be used. Try again, or describe it more simply.');
    boxes = {}; draw.forEach((x, i) => { const b = shapeBox(x); boxes['p' + i] = [r2(b[0]), r2(b[1]), r2(b[2]), r2(b[3])]; });
  }
  const m = motionFrom(data, boxes, ctx.sounds, false);
  const name = typeof data.name === 'string' ? data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) : '';
  if (!draw && !m.A.length && !m.note) throw new Error('The model did not answer with a drawing or a motion. Try again, or word it differently.');
  return { draw, details, A: m.A, sound: m.sound, note: m.note, name };
}

// ---- polish: what code can fix in a drawing without asking the model again ----
const half = (v) => Math.round(v * 2) / 2;
// returns {shapes, move:{k, cx, cy, dx, dy}, issues:[plain sentences for the model]}
export function polish(list) {
  // every number on the half grid
  const S = (s) => { const o = { ...s };
    for (const k of ['x', 'y', 'w', 'h', 'r', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'rx', 'ry']) if (typeof o[k] === 'number') o[k] = half(o[k]);
    if (o.bend) o.bend = o.bend.map(half); if (o.pts) o.pts = o.pts.map((p) => p.map(half)); if (o.rr) o.rr = o.rr.map(half); if (o.rad) o.rad = o.rad.map(half);
    if (o.t === 'rect') { o.w = Math.max(.5, o.w); o.h = Math.max(.5, o.h); } if (o.t === 'ell') { o.rx = Math.max(.5, o.rx); o.ry = Math.max(.5, o.ry); }
    return o; };
  let shapes = list.map(S);
  // the whole drawing inside the frame (2 to 22), and centred when it is nearly centred already
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const s of shapes) { const b = shapeBox(s); x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); }
  const w = x1 - x0, h = y1 - y0, k = Math.min(1, 20 / Math.max(w, h, .01)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  let dx = 0, dy = 0; const nx0 = cx - w * k / 2, nx1 = cx + w * k / 2, ny0 = cy - h * k / 2, ny1 = cy + h * k / 2;
  if (nx0 < 2) dx = 2 - nx0; else if (nx1 > 22) dx = 22 - nx1; if (ny0 < 2) dy = 2 - ny0; else if (ny1 > 22) dy = 22 - ny1;
  if (!dx && Math.abs(cx - 12) <= 1 && Math.abs(cx - 12) > .01) dx = 12 - cx;
  const move = { k, cx, cy, dx: half(dx * 2) / 2, dy: half(dy * 2) / 2 };
  if (k < 1 || move.dx || move.dy) shapes = shapes.map((s) => {
    const X = (x) => r2(cx + (x - cx) * k + move.dx), Y = (y) => r2(cy + (y - cy) * k + move.dy), K = (v) => r2(v * k), o = { ...s };
    if (o.t === 'line') Object.assign(o, { x1: X(o.x1), y1: Y(o.y1), x2: X(o.x2), y2: Y(o.y2) }, o.bend ? { bend: [X(o.bend[0]), Y(o.bend[1])] } : {});
    else if (o.t === 'rect') Object.assign(o, { x: X(o.x), y: Y(o.y), w: K(o.w), h: K(o.h), r: K(o.r || 0) }, o.rr ? { rr: o.rr.map(K) } : {});
    else if (o.t === 'ell') Object.assign(o, { cx: X(o.cx), cy: Y(o.cy), rx: K(o.rx), ry: K(o.ry) });
    else Object.assign(o, { pts: o.pts.map((p) => [X(p[0]), Y(p[1])]) }, o.rad ? { rad: o.rad.map(K) } : {});
    return o; });
  // what code cannot fix: the model is told plainly
  const issues = [];
  shapes.forEach((s, i) => { const b = shapeBox(s), bw = b[2] - b[0], bh = b[3] - b[1];
    if (s.t === 'line' && Math.hypot(s.x2 - s.x1, s.y2 - s.y1) < 1.5) issues.push(`p${i} is a line shorter than 1.5 units; make it longer or remove it.`);
    else if (s.t !== 'line' && (s.t === 'ell' || s.closed || s.t === 'rect') && Math.min(bw, bh) < 2.2) issues.push(`p${i} is only ${r2(Math.min(bw, bh))} units across; closed shapes need at least 2.5 so the hole inside stays open.`); });
  if (shapes.length > 10) issues.push(`The drawing has ${shapes.length} shapes; icons read better with 8 or fewer.`);
  return { shapes, move, issues };
}
// a motion's pivots follow the drawing when polish moved or shrank it
export function movePivots(A, m) {
  if (!m || (m.k === 1 && !m.dx && !m.dy)) return A;
  return A.map((a) => a.o ? { ...a, o: [r2(m.cx + (a.o[0] - m.cx) * m.k + m.dx), r2(m.cy + (a.o[1] - m.cy) * m.k + m.dy)] } : a);
}
// the second look: the model sees the drawing it made, as a picture, and fixes it or says it is good
export function reviewBrief(first, ask, issues, soundNames) {
  const user = 'The person asked: ' + String(ask).slice(0, 600) + '\n\nYou answered with this drawing (p0, p1… in order):\n' + JSON.stringify(first.draw).slice(0, 4000)
    + (first.A.length ? '\nand this motion:\n' + JSON.stringify(first.A).slice(0, 3000) : '')
    + '\n\nThe picture shows that drawing as it will look, at 512 pixels for the 24 units.'
    + (issues.length ? '\nChecks found these problems:\n- ' + issues.join('\n- ') : '')
    + '\n\nLook at the picture as a designer would. Does it clearly read as what was asked, even small? Are lines evenly spaced, nothing crossing, nothing cramped or lopsided, proportions like the examples? '
    + 'If it is good and no problems were listed, answer only {"ok":true}. Otherwise answer with the whole fixed drawing and its motion, in the usual JSON shape.'
    + '\n\nSounds you may pick from: ' + soundNames.slice(0, 140).join(', ');
  return { system: CHAT, user };
}

// ---- the same drawing, for AI assistants outside the maker (the hosted MCP server's draw_icon) ----
// The sounds the maker's own motions use: an assistant picks from these.
export const DRAW_SOUNDS = ['pop', 'tap', 'swish', 'whoosh', 'bounce', 'thump', 'rise', 'drop', 'flip', 'wobble', 'buzz', 'breeze', 'swoop', 'ratchet', 'woodblock', 'bell', 'click', 'tick', 'chime', 'ding'];
// The house style as one guide: the same rules and examples the maker's chat follows, written for a tool caller.
export function drawGuide() {
  const core = CHAT.split('\n\nEach turn, read the request')[0].replace('You are the assistant inside an icon maker. You draw small icons and write their motion.', 'How to draw a Magic Glyphs icon and write its motion.').replace('You return motion for those parts as JSON and nothing else.', 'Motion is written for those parts.');
  return core + `

How to make one with these tools:
1. Plan first, in a sentence: the silhouette, the parts, and which part moves.
2. Call draw_icon with name, shapes (the drawing, as above), motions (for the parts p0, p1… in shape order) and sound (one of: ${DRAW_SOUNDS.join(', ')}).
3. draw_icon tidies the drawing onto the half grid, centres it, and lists any problems it finds. Look at the SVG preview it returns as a designer would: does it read clearly at small size, is the spacing even, does anything cross or look lopsided? If anything is off, fix it and call draw_icon again.
4. Give the person the play link (the icon moves and plays its sound) and the icon maker link (to edit it, change its motion or sound, and export it).`;
}
// A drawing and its motion from a tool call, checked and tidied like the maker's own: {icon, issues, svg} or throws a plain Error.
export function buildDrawn(input) {
  const raw = input && typeof input === 'object' ? input : {};
  if (!Array.isArray(raw.shapes) || !raw.shapes.length) throw new Error('Give the drawing as "shapes": a list of line, rect, ell and poly shapes on the 24 by 24 grid. Call icon_drawing_guide for the format.');
  const sounds = DRAW_SOUNDS, r = cleanReply(JSON.stringify({ draw: raw.shapes, motions: Array.isArray(raw.motions) ? raw.motions : [], sound: typeof raw.sound === 'string' ? raw.sound : '', note: 'x' }), { boxes: {}, sounds });
  const p = polish(r.draw), A = movePivots(r.A, p.move), shapes = p.shapes;
  const name = String(raw.name || 'my-icon').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'my-icon';
  const icon = { n: name, c: 'custom', t: '', s: r.sound || 'pop', L: shapes.map((x, i) => ({ i: 'p' + i, k: r.details && r.details[i] ? 'i' : 'c', p: [{ d: shapeD(x) }] })), A };
  const issues = p.issues.slice();
  if (Array.isArray(raw.shapes) && raw.shapes.length > r.draw.length) issues.unshift((raw.shapes.length - r.draw.length) + ' shape(s) could not be read and were left out; check the format in icon_drawing_guide.');
  if (Array.isArray(raw.motions) && raw.motions.length && !A.length) issues.push('None of the motions could be used: each needs "l" naming parts p0, p1…, a "p" of tx, ty, r, s, sx or sy, and keyframes "k" ending at 0.');
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + shapes.map((x) => '<path d="' + shapeD(x) + '"/>').join('') + '</svg>';
  return { icon, shapes, issues, svg };
}
