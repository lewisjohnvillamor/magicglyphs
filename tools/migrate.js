// Moving a project from another icon set to Magic Glyphs: find the icons it imports, match each to a Magic Glyphs
// icon, and rewrite React and Vue code to use <MagicGlyph name="..." />.
// Supported: Lucide, Heroicons, react-icons, Font Awesome, Material (MUI), Tabler, Phosphor, Feather, Radix, Iconoir.

const SETS = [
  { set: 'lucide', re: /^(lucide-react|lucide-vue-next|lucide-svelte|lucide-preact|lucide-solid|@lucide\/[\w-]+)$/ },
  { set: 'heroicons', re: /^@heroicons\/(react|vue)\// },
  { set: 'react-icons', re: /^react-icons\/\w+$/ },
  { set: 'fontawesome', re: /^@fortawesome\/(free|pro)-[\w-]+-svg-icons$|^@fortawesome\/react-fontawesome$/ },
  { set: 'material', re: /^@mui\/icons-material(\/[\w]+)?$|^@material-ui\/icons(\/[\w]+)?$/ },
  { set: 'tabler', re: /^@tabler\/icons-(react|vue)$/ },
  { set: 'phosphor', re: /^(@phosphor-icons\/(react|vue)|phosphor-react)$/ },
  { set: 'feather', re: /^(react-feather|vue-feather)$/ },
  { set: 'radix', re: /^@radix-ui\/react-icons$/ },
  { set: 'iconoir', re: /^iconoir-react$/ },
];
// names that differ between sets (after the name is turned into kebab-case and stripped of prefixes and suffixes)
const ALIAS = {
  'trash-2': 'trash', 'trash-can': 'trash', delete: 'trash', 'delete-outline': 'trash', 'delete-forever': 'trash', bin: 'trash', x: 'close', 'x-mark': 'close', xmark: 'close', times: 'close', clear: 'close', cancel: 'close', cross: 'close', 'cross-1': 'close', 'cross-2': 'close',
  cog: 'settings', 'cog-6-tooth': 'settings', 'cog-8-tooth': 'settings', gear: 'settings', 'gear-six': 'settings', sliders: 'sliders', 'adjustments-horizontal': 'sliders', tune: 'sliders',
  'magnifying-glass': 'search', 'search-outline': 'search', envelope: 'mail', email: 'mail', 'at-sign': 'mail', person: 'user', 'user-circle': 'user', account: 'user', 'account-circle': 'user', group: 'users', people: 'users', 'user-group': 'users',
  add: 'plus', 'plus-circle': 'plus', 'plus-small': 'plus', remove: 'minus', 'minus-small': 'minus', pen: 'edit', 'pen-to-square': 'edit', 'pencil-square': 'edit', 'edit-2': 'edit', 'edit-3': 'edit', create: 'edit', 'pen-line': 'edit',
  done: 'check', 'check-circle': 'check', tick: 'check', 'circle-check': 'check', bars: 'menu', 'bars-3': 'menu', hamburger: 'menu', 'list-bullet': 'list',
  'more-horizontal': 'ellipsis', 'more-vertical': 'ellipsis', 'more-horiz': 'ellipsis', 'more-vert': 'ellipsis', 'ellipsis-horizontal': 'ellipsis', 'ellipsis-vertical': 'ellipsis', 'dots-horizontal': 'ellipsis', 'dots-vertical': 'ellipsis', 'dots-three': 'ellipsis', 'ellipsis-h': 'ellipsis', 'ellipsis-v': 'ellipsis', 'dots-three-outline': 'ellipsis',
  'refresh-cw': 'refresh', 'refresh-ccw': 'refresh', 'rotate-cw': 'refresh', 'rotate-ccw': 'refresh', 'arrow-path': 'refresh', 'rotate-right': 'refresh', sync: 'refresh', autorenew: 'refresh', 'arrows-clockwise': 'refresh', 'reload': 'refresh',
  'alert-triangle': 'warning', 'triangle-alert': 'warning', 'exclamation-triangle': 'warning', 'warning-amber': 'warning', 'alert-circle': 'info', 'circle-alert': 'info', 'exclamation-circle': 'info', 'information-circle': 'info', 'info-circle': 'info', 'circle-info': 'info',
  'help-circle': 'help', 'circle-help': 'help', 'question-mark-circle': 'help', 'circle-question': 'help', 'question-circle': 'help', 'help-outline': 'help', question: 'help',
  'shopping-cart': 'cart', 'shopping-bag': 'bag', 'cart-shopping': 'cart', 'add-shopping-cart': 'cart-plus', 'credit-card': 'card', payment: 'card', 'message-square': 'chat', 'message-circle': 'chat', message: 'chat', 'chat-bubble-left': 'chat', 'chat-bubble-oval-left': 'chat', comment: 'chat', comments: 'chat', forum: 'chat', 'chat-circle': 'chat',
  'map-pin': 'pin', 'location-dot': 'pin', 'map-marker': 'pin', place: 'pin', 'location-on': 'pin', 'map-pin-line': 'pin', unlock: 'lock-open', 'lock-open': 'lock-open', 'lock-closed': 'lock', 'lock-outline': 'lock',
  zap: 'bolt', 'bolt-lightning': 'bolt', flash: 'bolt', 'flash-on': 'bolt', 'lightning-bolt': 'bolt', lightning: 'bolt', loader: 'loader', 'loader-2': 'spinner', 'loader-circle': 'spinner', spinner: 'spinner', 'circle-notch': 'spinner',
  'external-link': 'external-link', 'arrow-top-right-on-square': 'external-link', 'open-in-new': 'external-link', 'arrow-square-out': 'external-link', 'up-right-from-square': 'external-link', launch: 'external-link',
  'log-out': 'log-out', logout: 'log-out', 'sign-out': 'log-out', 'right-from-bracket': 'log-out', 'arrow-right-on-rectangle': 'log-out', 'arrow-left-on-rectangle': 'log-in', 'log-in': 'log-in', login: 'log-in', 'sign-in': 'log-in', 'right-to-bracket': 'log-in',
  'arrow-down-tray': 'download', 'arrow-up-tray': 'upload', 'file-download': 'download', 'file-upload': 'upload', 'cloud-download': 'download', 'cloud-upload': 'upload', 'content-copy': 'copy', clipboard: 'copy', 'document-duplicate': 'copy', duplicate: 'copy', clone: 'copy',
  'eye-slash': 'eye-off', 'visibility-off': 'eye-off', visibility: 'eye', 'eye-closed': 'eye-off', 'heart-outline': 'heart', favorite: 'heart', 'favorite-border': 'heart', 'star-outline': 'star', 'star-border': 'star', notifications: 'bell', 'notifications-none': 'bell', bell: 'bell', 'bell-ring': 'bell',
  'calendar-days': 'calendar', 'calendar-today': 'calendar', event: 'calendar', schedule: 'clock', 'access-time': 'clock', 'clock-3': 'clock', house: 'home', 'home-outline': 'home', 'photo': 'image', picture: 'image', 'image-outline': 'image', 'file-text': 'file', document: 'file', 'document-text': 'file', description: 'file', 'insert-drive-file': 'file',
  'folder-open': 'folder', link: 'link', 'link-2': 'link', 'paper-plane': 'send', 'paper-airplane': 'send', 'phone-call': 'phone', call: 'phone', 'globe-alt': 'globe', language: 'globe', public: 'globe', earth: 'globe', 'light-mode': 'sun', 'dark-mode': 'moon',
  'bookmark-border': 'bookmark', 'tag-outline': 'tag', 'local-offer': 'tag', 'card-giftcard': 'gift', 'photo-camera': 'camera', videocam: 'video', 'play-arrow': 'play', 'play-circle': 'play', 'pause-circle': 'pause', microphone: 'mic', 'layout-grid': 'grid', 'squares-2x2': 'grid', 'grid-view': 'grid', apps: 'grid', 'table-cells': 'grid',
  'chevron-down': 'chevron-down', 'expand-more': 'chevron-down', 'expand-less': 'chevron-up', 'chevron-right': 'chevron-right', 'chevron-left': 'chevron-left', 'navigate-next': 'chevron-right', 'navigate-before': 'chevron-left', 'keyboard-arrow-down': 'chevron-down', 'keyboard-arrow-up': 'chevron-up', 'keyboard-arrow-right': 'chevron-right', 'keyboard-arrow-left': 'chevron-left', 'angle-down': 'chevron-down', 'angle-up': 'chevron-up', 'angle-right': 'chevron-right', 'angle-left': 'chevron-left', 'caret-down': 'chevron-down', 'caret-up': 'chevron-up', 'caret-right': 'chevron-right', 'caret-left': 'chevron-left',
  'arrow-forward': 'arrow-right', 'arrow-back': 'arrow-left', 'arrow-upward': 'arrow-up', 'arrow-downward': 'arrow-down', 'arrow-long-right': 'arrow-right', 'arrow-long-left': 'arrow-left', 'arrow-small-right': 'arrow-right', 'arrow-small-left': 'arrow-left',
  'share-2': 'share', 'share-nodes': 'share', 'ios-share': 'share', 'arrow-up-on-square': 'share', 'funnel': 'filter', 'filter-list': 'filter', 'filter-alt': 'filter', 'save-alt': 'save', 'floppy-disk': 'save', 'print': 'printer', 'mail-outline': 'mail', 'inbox': 'inbox', 'shield-check': 'shield-check', 'thumbs-up': 'thumbs-up', 'thumb-up': 'thumbs-up', 'like': 'thumbs-up',
};
const PREFIX = { 'react-icons': /^(Fa6|Fa|Md|Fi|Hi2|Hi|Io5|Io|Ai|Bi|Bs|Ri|Tb|Lu|Pi|Gi|Gr|Cg|Vsc|Ti|Wi|Ci|Fc|Go|Im|Lia|Rx|Sl|Tfi|Di|Si)(?=[A-Z0-9])/, fontawesome: /^fa(?=[A-Z0-9])/, tabler: /^Icon(?=[A-Z0-9])/ };
const SUFFIX = /(Icon|Outlined|Outline|Rounded|Sharp|TwoTone|Solid|Filled|Fill|Line|Duotone|Thin|Light|Bold|Regular|Mini|Micro)+$/;
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').replace(/([a-zA-Z])(\d)/g, '$1-$2').toLowerCase();
function setOf(src) { const s = SETS.find((x) => x.re.test(src)); return s && s.set; }
// what an imported name means, in kebab-case without set-specific decoration
function plain(set, name) {
  let n = name; if (PREFIX[set]) n = n.replace(PREFIX[set], '');
  if (set === 'react-icons') n = n.replace(/^(Outline|Fill|Solid|Reg)(?=[A-Z])/, '').replace(/^Ai(Outline|Fill|Twotone)/, '');
  n = n.replace(SUFFIX, '') || n;
  if (set === 'material') n = n.replace(/^Outlined/, '');
  return kebab(n).replace(/-+/g, '-').replace(/^-|-$/g, '');
}
// one name to a Magic Glyphs icon: exact, then a known alias, then the best search result
function match(L, wanted) {
  const res = (name, how) => ({ icon: name, how, free: L.isFree(name) });
  if (L.known.has(wanted)) return res(wanted, 'same name');
  const a = ALIAS[wanted]; if (a && L.known.has(a)) return res(a, 'same meaning');
  const tail = wanted.replace(/-(\d+|circle|square|outline|alt|o)$/g, ''); if (tail !== wanted && L.known.has(tail)) return res(tail, 'same meaning');
  if (ALIAS[tail] && L.known.has(ALIAS[tail])) return res(ALIAS[tail], 'same meaning');
  const r = L.search(wanted.replace(/-/g, ' '), { limit: 3 });
  if (r.length && r[0].score >= 40) return { ...res(r[0].name, 'closest match'), alternatives: r.slice(1).map((x) => x.name) };
  return { icon: null, how: 'no match', alternatives: r.map((x) => x.name) };
}
// find imports of known icon sets in one file's text
function scan(code) {
  const found = [];
  const re = /import\s*(type\s+)?(\{[^}]*\}|\*\s+as\s+\w+|\w+)(\s*,\s*\{[^}]*\})?\s*from\s*['"]([^'"]+)['"];?/g; let m;
  while ((m = re.exec(code))) {
    const src = m[4], set = setOf(src); if (!set || m[1]) continue;
    const names = [];
    const brace = (m[2].startsWith('{') ? m[2] : '') + (m[3] || '');
    for (const part of brace.replace(/[{}]/g, ',').split(',').map((s) => s.trim()).filter(Boolean)) { const [imp, local] = part.split(/\s+as\s+/); names.push({ imported: imp.trim(), local: (local || imp).trim() }); }
    // default imports: @mui/icons-material/Delete, react-feather default, etc.
    if (!m[2].startsWith('{') && !m[2].startsWith('*')) { const fromPath = src.split('/').pop(); names.push({ imported: set === 'material' && /^[A-Z]/.test(fromPath) ? fromPath : m[2], local: m[2] }); }
    if (set === 'fontawesome' && /react-fontawesome/.test(src)) { names.length = 0; }
    found.push({ statement: m[0], from: src, set, names });
  }
  return found;
}
// rewrite one React or Vue file: drop the old imports, import MagicGlyph once, and turn <BellIcon .../> into <MagicGlyph name="bell" .../>
function rewrite(L, code, file) {
  const imports = scan(code); if (!imports.length) return { code, changes: [], skipped: [] };
  const vue = /\.vue$/.test(file || '') || /<template[\s>]/.test(code), changes = [], skipped = [];
  const map = new Map();
  for (const im of imports) for (const n of im.names) {
    if (im.set === 'fontawesome' && /^fa[A-Z]/.test(n.imported)) { const mt = match(L, plain('fontawesome', n.imported)); map.set(n.local, { ...mt, from: n.imported, set: im.set, fa: true }); continue; }
    const mt = match(L, plain(im.set, n.imported));
    const solid = (im.set === 'heroicons' && /\/solid$/.test(im.from)) || (im.set === 'react-icons' && /(^[A-Z][a-z0-9]*Fill|Fill$|Solid$)/.test(n.imported)) || /Solid$|Filled$/.test(n.imported);
    map.set(n.local, { ...mt, from: n.imported, set: im.set, variant: solid ? 'solid' : null });
  }
  let out = code;
  for (const [local, mt] of map) {
    if (!mt.icon) { skipped.push(local); continue; }
    let used = false;
    if (mt.fa) {
      // <FontAwesomeIcon icon={faBell} ... />
      out = out.replace(new RegExp(`<FontAwesomeIcon([^>]*?)\\sicon=\\{\\s*${local}\\s*\\}([^>]*?)(/?)>`, 'g'), (_, a, b, self) => { used = true; return `<MagicGlyph name="${mt.icon}"${a}${b}${self ? ' /' : ''}>`; });
    } else {
      out = out.replace(new RegExp(`<${local}(?=[\\s/>])`, 'g'), () => { used = true; return `<MagicGlyph name="${mt.icon}"${mt.variant ? ' variant="solid"' : ''}`; }).replace(new RegExp(`</${local}>`, 'g'), '</MagicGlyph>');
    }
    if (used) changes.push({ from: mt.from, to: mt.icon, how: mt.how, free: mt.free }); else skipped.push(local);
  }
  // props: keep size, className, style; translate the ones that have a Magic Glyphs meaning; drop the rest and say so
  const dropped = new Set();
  out = out.replace(/<MagicGlyph name="([^"]*)"([^>]*?)(\/?)>/g, (all, name, rest, self) => {
    const attrs = []; const re = /\s+([:@]?[A-Za-z][\w:.-]*)(?:=(\{(?:[^{}]|\{[^{}]*\})*\}|"[^"]*"|'[^']*'))?/g; let m;
    let tail = rest; while ((m = re.exec(rest))) attrs.push([m[1], m[2]]);
    const keep = []; let variant = null, style = null, color = null;
    for (const [raw, v] of attrs) {
      // Vue: :prop and @event; events and v- directives pass straight through
      if (/^@|^v-on:|^v-(if|else|show|for)/.test(raw)) { keep.push(v === undefined ? raw : `${raw}=${v}`); continue; }
      const k = raw.replace(/^:|^v-bind:/, ''), bound = k !== raw;
      const lit = v && /^["']/.test(v) && !bound ? v.slice(1, -1) : null;
      if (bound && ['size', 'class', 'style', 'variant', 'trigger', 'sound', 'key', 'id'].includes(k)) { keep.push(`${raw}=${v}`); continue; }
      if (k === 'size' && lit !== null && !/^\d+(\.\d+)?$/.test(lit)) { dropped.add('size="' + lit + '"'); continue; }
      if (k === 'size' && lit !== null) { keep.push(`size={${lit}}`); continue; }
      if (['size', 'className', 'class', 'style', 'variant', 'trigger', 'sound', 'soundOptions', 'playerRef', 'key', 'ref', 'onClick', 'id'].includes(k)) { if (k === 'style') style = v; else if (k === 'variant') variant = v; else keep.push(v === undefined ? k : `${k}=${v}`); continue; }
      if (k === 'title' || k === 'aria-label') { keep.push(`label=${v}`); continue; }
      if (k === 'weight' && lit) { if (lit === 'fill') variant = '"solid"'; else if (lit === 'duotone') variant = '"duotone"'; else dropped.add('weight'); continue; }
      if (k === 'fontSize' && lit) { const px = { small: 20, medium: 24, large: 35 }[lit]; if (px) keep.push(`size={${px}}`); continue; }
      if (k === 'color' && lit && !['inherit', 'currentColor', 'action', 'primary', 'secondary', 'disabled', 'error', 'info', 'success', 'warning'].includes(lit)) { color = lit; continue; }
      // line weight carries over: Lucide, Feather and Tabler's strokeWidth is Magic Glyphs' stroke (kept between 1 and 2.5)
      if ((k === 'strokeWidth' || k === 'stroke-width') && v !== undefined) { keep.push(`${bound ? ':' : ''}stroke=${v}`); continue; }
      if (k === 'absoluteStrokeWidth' || k === 'absolute-stroke-width') { keep.push(v === undefined ? (vue ? 'absolute-stroke' : 'absoluteStroke') : `${bound ? ':' : ''}${vue ? 'absolute-stroke' : 'absoluteStroke'}=${v}`); continue; }
      if (['stroke', 'aria-hidden', 'focusable', 'mirrored', 'fixedWidth', 'fw'].includes(k)) continue;
      dropped.add(k);
    }
    if (color && !style) style = vue ? `"color: ${color}"` : `{{ color: '${color}' }}`; else if (color) dropped.add('color');
    return `<MagicGlyph name="${name}"${variant ? ` variant=${variant}` : ''}${keep.map((x) => ' ' + x).join('')}${style ? ` style=${style}` : ''}${self ? ' /' : ''}>`;
  });
  // drop the old imports whose names are all replaced
  for (const im of imports) {
    const left = im.names.filter((n) => skipped.includes(n.local));
    if (im.set === 'fontawesome' && /react-fontawesome/.test(im.from)) { if (!new RegExp('<FontAwesomeIcon').test(out)) out = out.replace(im.statement, ''); continue; }
    if (!left.length) out = out.replace(im.statement, '');
    else if (left.length < im.names.length) out = out.replace(im.statement, `import { ${left.map((n) => n.imported === n.local ? n.local : n.imported + ' as ' + n.local).join(', ')} } from '${im.from}';`);
  }
  if (changes.length && !/from\s+['"]magic-glyphs\/(react|vue)['"]/.test(out)) {
    const line = `import { MagicGlyph } from 'magic-glyphs/${vue ? 'vue' : 'react'}';\n`;
    if (vue) out = out.replace(/(<script[^>]*>\s*\n?)/, `$1${line}`);
    else { const m = out.match(/^(['"]use client['"];?\s*\n)/); out = m ? out.replace(m[1], m[1] + line) : line + out; }
  }
  out = out.replace(/\n{3,}/g, '\n\n').replace(/(<script[^>]*>\n)\n+/, '$1');
  return { code: out, changes, skipped, dropped: [...dropped] };
}
module.exports = { scan, rewrite, match, plain, SETS };
