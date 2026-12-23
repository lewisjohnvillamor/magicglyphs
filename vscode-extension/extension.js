// Magic Glyphs for VS Code: browse the library in a side panel or a quick pick, and insert icons as code
// that fits the open file. Icon data comes from the Magic Glyphs API, so new icons appear without an update.
'use strict';
const vscode = require('vscode');
const path = require('path');

const API = 'https://api.magicglyphs.com';
const BUY = 'https://magicglyphs.com/buy';
const KEY = 'magicGlyphs.key';
const STYLES = ['outline', 'solid', 'duotone', 'glass', 'tile', 'offset', 'gradient', 'neon', 'dashed', 'multicolor', 'sticker', 'sketch', '3d', 'clay', 'glitch', 'halftone', 'hatched', 'inline', 'metallic', 'holographic', 'blueprint', 'badge', 'paper', 'pixel', 'isometric', 'emboss', 'chalk', 'stamp'];
const TAG_LANGS = new Set(['html', 'php', 'astro', 'svelte', 'markdown', 'mdx', 'liquid', 'handlebars', 'twig', 'blade', 'erb', 'razor', 'django-html', 'jinja', 'nunjucks', 'ejs', 'pug', 'vue-html']);
const CLI_FORMATS = { dart: 'flutter', swift: 'swiftui', kotlin: 'compose', csharp: 'winui', gdscript: 'godot', rust: 'rust', qml: 'qml', xml: 'svg', json: 'lottie' };

let ctx, list = null, listAt = 0, lastEditor = null, view = null;
const cache = new Map();

const pascal = (n) => n.split(/[^a-z0-9]+/i).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join('').replace(/^(\d)/, 'Glyph$1') + 'Glyph';
const getKey = () => ctx.secrets.get(KEY);

async function loadList() {
  if (list && Date.now() - listAt < 6 * 3600e3) return list;
  const r = await fetch(API + '/r/registry.json');
  if (!r.ok) throw new Error('The icon list could not be loaded (' + r.status + ').');
  const d = await r.json();
  list = (d.items || []).map((x) => ({ name: x.name, title: (x.title || x.name).replace(/ glyph$/, ''), text: (x.name + ' ' + (x.description || '')).toLowerCase(), cat: ((x.description || '').match(/\(([^)]+)\)/) || [])[1] || '', free: !!(x.meta && x.meta.free) }));
  listAt = Date.now();
  return list;
}

class Locked extends Error {}
async function loadIcon(name) {
  if (cache.has(name)) return cache.get(name);
  const key = await getKey();
  const r = await fetch(API + '/r/' + encodeURIComponent(name) + '.json', key ? { headers: { authorization: 'Bearer ' + key } } : undefined);
  if (r.status === 401 || r.status === 403) throw new Locked('"' + name + '" is part of the full library.');
  if (!r.ok) throw new Error('The icon "' + name + '" could not be loaded (' + r.status + ').');
  const d = await r.json();
  const m = String(d.files[0].content).match(/register\((\[.*?\])\);/s);
  if (!m) throw new Error('The icon "' + name + '" could not be read.');
  const ic = JSON.parse(m[1])[0];
  cache.set(name, ic);
  return ic;
}

// ---------- writing code ----------
function workspaceFor(doc) {
  const f = vscode.workspace.getWorkspaceFolder(doc.uri) || (vscode.workspace.workspaceFolders || [])[0];
  return f ? f.uri : null;
}
async function exists(uri) { try { await vscode.workspace.fs.stat(uri); return true; } catch { return false; } }
async function componentsDir(root) {
  const set = vscode.workspace.getConfiguration('magicGlyphs').get('componentsFolder');
  if (set) return vscode.Uri.joinPath(root, set);
  return vscode.Uri.joinPath(root, ...((await exists(vscode.Uri.joinPath(root, 'src'))) ? ['src', 'components', 'magic-glyphs'] : ['magic-glyphs']));
}
async function write(uri, text) {
  await vscode.workspace.fs.createDirectory(vscode.Uri.joinPath(uri, '..'));
  await vscode.workspace.fs.writeFile(uri, Buffer.from(text, 'utf8'));
}
function relImport(fromDoc, target) {
  let p = path.relative(path.dirname(fromDoc.uri.fsPath), target.fsPath).replace(/\\/g, '/').replace(/\.(tsx|jsx)$/, '');
  return p.startsWith('.') ? p : './' + p;
}
const reactFile = (ic, ts) => `'use client';
import { MagicGlyph, register${ts ? ', type MagicGlyphProps' : ''} } from 'magic-glyphs/react';

register(${JSON.stringify([ic])});

/** Animated "${ic.n}" icon. Props: variant, size, trigger, label, sound, className, style. */
export default function ${pascal(ic.n)}(props${ts ? ": Omit<MagicGlyphProps, 'name'>" : ''}) {
  return <MagicGlyph name="${ic.n}" variant="outline" {...props} />;
}
`;
const vueFile = (ic) => `<script setup>
import { ref } from 'vue';
import { MagicGlyph, register } from 'magic-glyphs/vue';

register(${JSON.stringify([ic])});

// play() from a template ref: <${pascal(ic.n)} ref="icon" /> then icon.value.play()
const glyph = ref(null);
defineExpose({ play: () => glyph.value?.play() });
</script>

<template>
  <MagicGlyph ref="glyph" name="${ic.n}" variant="outline" v-bind="$attrs" />
</template>
`;

async function addImport(editor, line, afterPattern) {
  const doc = editor.document, text = doc.getText();
  if (text.includes(line)) return;
  let pos = new vscode.Position(0, 0);
  if (afterPattern) {
    const m = afterPattern.exec(text);
    if (!m) return false;
    pos = doc.positionAt(m.index + m[0].length);
    return editor.edit((e) => e.insert(pos, '\n' + line));
  }
  // below the last import at the top of the file, or below 'use client'
  const lines = text.split('\n');
  let at = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*import\s/.test(lines[i]) || /^\s*['"]use (client|server)['"]/.test(lines[i])) at = i;
    else if (lines[i].trim() && !/^\s*(\/\/|\/\*|\*)/.test(lines[i]) && at >= 0) break;
  }
  pos = new vscode.Position(at + 1, 0);
  return editor.edit((e) => e.insert(pos, line + '\n'));
}

async function insertIcon(name, style) {
  const editor = vscode.window.activeTextEditor || lastEditor;
  const sound = vscode.workspace.getConfiguration('magicGlyphs').get('sound') ? ' sound' : '';
  const variant = style && style !== 'outline' ? ` variant="${style}"` : '';
  if (!editor) {
    await vscode.env.clipboard.writeText(`<magic-glyph name="${name}"${variant}${sound}></magic-glyph>`);
    return vscode.window.showInformationMessage(`No file is open, so the ${name} tag was copied to the clipboard.`);
  }
  const doc = editor.document, lang = doc.languageId;
  let ic;
  try { ic = await loadIcon(name); } catch (e) {
    if (e instanceof Locked) {
      const pick = await vscode.window.showWarningMessage(e.message + ' Enter your licence key to use it.', 'Enter licence key', 'Get a licence');
      if (pick === 'Enter licence key') { if (await setKey()) return insertIcon(name, style); }
      else if (pick === 'Get a licence') vscode.env.openExternal(vscode.Uri.parse(BUY));
      return;
    }
    return vscode.window.showErrorMessage(e.message);
  }
  const root = workspaceFor(doc);
  const comp = pascal(name);

  if ((lang === 'typescriptreact' || lang === 'javascriptreact') && root) {
    const ts = lang === 'typescriptreact' || (await exists(vscode.Uri.joinPath(root, 'tsconfig.json')));
    const file = vscode.Uri.joinPath(await componentsDir(root), comp + (ts ? '.tsx' : '.jsx'));
    if (!(await exists(file))) await write(file, reactFile(ic, ts));
    await editor.insertSnippet(new vscode.SnippetString(`<${comp}${variant}${sound} />`));
    await addImport(editor, `import ${comp} from '${relImport(doc, file)}';`);
    return done(name, file, root);
  }
  if (lang === 'vue' && root) {
    const file = vscode.Uri.joinPath(await componentsDir(root), comp + '.vue');
    if (!(await exists(file))) await write(file, vueFile(ic));
    await editor.insertSnippet(new vscode.SnippetString(`<${comp}${variant}${sound} />`));
    const line = `import ${comp} from '${relImport(doc, file).replace(/\.vue$/, '')}.vue';`;
    if ((await addImport(editor, line, /<script[^>]*setup[^>]*>/)) === false) {
      await vscode.env.clipboard.writeText(line);
      vscode.window.showInformationMessage('Add the import to your script block; it is on the clipboard: ' + line);
    }
    return done(name, file, root);
  }
  if (TAG_LANGS.has(lang) || !root) {
    await editor.insertSnippet(new vscode.SnippetString(`<magic-glyph name="${name}"${variant}${sound}></magic-glyph>`));
    if (root && !(await isFree(name))) await addWebIcon(ic, root);
    return;
  }
  // other platforms: the command line tool writes native code
  const fmt = CLI_FORMATS[lang] || 'svg';
  const cmd = `npx magic-glyphs add ${name} --format ${fmt}${style && style !== 'outline' ? ' --style ' + style : ''}`;
  await vscode.env.clipboard.writeText(cmd);
  const pick = await vscode.window.showInformationMessage(`For ${lang} files, the command line tool writes the ${name} icon as ${fmt}. The command is on the clipboard.`, 'Run in terminal');
  if (pick === 'Run in terminal') {
    const key = await getKey();
    const t = vscode.window.createTerminal({ name: 'Magic Glyphs', cwd: root, env: key ? { MAGIC_GLYPHS_KEY: key } : undefined });
    t.show(); t.sendText(cmd, false);
  }
}
async function isFree(name) { try { return (await loadList()).some((i) => i.name === name && i.free); } catch { return false; } }

// paid icons on plain web pages: their data goes in one file the page loads after the runtime
async function addWebIcon(ic, root) {
  const file = vscode.Uri.joinPath(root, 'magic-glyphs', 'icons.js');
  let icons = [];
  try { const m = Buffer.from(await vscode.workspace.fs.readFile(file)).toString('utf8').match(/register\((\[.*\])\);/s); if (m) icons = JSON.parse(m[1]); } catch { /* new file */ }
  const isNew = !icons.length;
  icons = icons.filter((i) => i.n !== ic.n).concat([ic]);
  await write(file, '// Magic Glyphs icons from the full library, added by the VS Code extension. Load this after the runtime script.\nMagicGlyphs.register(' + JSON.stringify(icons) + ');\n');
  if (isNew) {
    const tag = '<script src="/magic-glyphs/icons.js" defer></script>';
    await vscode.env.clipboard.writeText(tag);
    vscode.window.showInformationMessage('Icons from the full library are saved in magic-glyphs/icons.js. Load it after the Magic Glyphs script; the tag is on the clipboard: ' + tag);
  }
}

const shown = new Set();
function done(name, file, root) {
  if (shown.has(root.fsPath)) return;
  shown.add(root.fsPath);
  vscode.workspace.findFiles(new vscode.RelativePattern(root, 'node_modules/magic-glyphs/package.json'), null, 1).then((f) => {
    if (f.length) return;
    vscode.window.showInformationMessage(`The ${name} component needs the magic-glyphs package.`, 'Install it').then((p) => { if (p) install(root); });
  });
}
function install(root) {
  const t = vscode.window.createTerminal({ name: 'Magic Glyphs', cwd: root || workspaceFor((vscode.window.activeTextEditor || {}).document || {}) || undefined });
  t.show(); t.sendText('npm install magic-glyphs');
}

// ---------- licence ----------
async function setKey() {
  const raw = await vscode.window.showInputBox({ title: 'Magic Glyphs licence key', prompt: 'The key from your purchase email (or a Magic Glyphs key)', password: true, ignoreFocusOut: true });
  if (!raw || !raw.trim()) return false;
  let k = raw.trim();
  try {
    if (!/^MG1\./.test(k)) {
      const g = await fetch(API + '/v1/redeem', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ licence_key: k }) });
      const gd = await g.json().catch(() => ({}));
      if (!g.ok || !gd.key) { vscode.window.showErrorMessage(gd.error || 'That key was not accepted.'); return false; }
      k = gd.key;
    }
    const r = await fetch(API + '/v1/licence', { headers: { authorization: 'Bearer ' + k } });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { vscode.window.showErrorMessage(d.error || 'That key was not accepted.'); return false; }
  } catch { vscode.window.showErrorMessage('The licence server could not be reached. Please try again.'); return false; }
  await ctx.secrets.store(KEY, k);
  cache.clear();
  vscode.window.showInformationMessage('Full Magic Glyphs library unlocked.');
  post({ type: 'key', on: true });
  return true;
}
async function removeKey() {
  await ctx.secrets.delete(KEY);
  cache.clear();
  post({ type: 'key', on: false });
  vscode.window.showInformationMessage('Licence key removed from VS Code.');
}

// ---------- quick pick ----------
async function quickInsert() {
  let items;
  try { items = await loadList(); } catch (e) { return vscode.window.showErrorMessage(e.message); }
  const key = await getKey();
  const pick = await vscode.window.showQuickPick(items.map((i) => ({ label: i.name, description: i.cat, detail: i.free ? undefined : key ? undefined : '$(lock) Full library', name: i.name, alwaysShow: false })), { title: 'Insert a Magic Glyphs icon', placeHolder: 'Search ' + items.length.toLocaleString('en') + ' icons', matchOnDescription: true });
  if (!pick) return;
  const last = ctx.globalState.get('style', 'outline');
  const s = await vscode.window.showQuickPick(STYLES.map((x) => ({ label: x[0].toUpperCase() + x.slice(1), value: x, picked: x === last, description: x === last ? 'last used' : undefined })), { title: 'Style for ' + pick.name });
  if (!s) return;
  ctx.globalState.update('style', s.value);
  return insertIcon(pick.name, s.value);
}

// ---------- side panel ----------
function post(msg) { if (view) view.webview.postMessage(msg); }
class Panel {
  resolveWebviewView(v) {
    view = v;
    const w = v.webview, media = vscode.Uri.joinPath(ctx.extensionUri, 'media');
    w.options = { enableScripts: true, localResourceRoots: [media] };
    const nonce = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    const u = (f) => w.asWebviewUri(vscode.Uri.joinPath(media, f));
    w.html = `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${API} data:; style-src ${w.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<link rel="stylesheet" href="${u('panel.css')}"></head><body>
<div id="app"></div>
<script nonce="${nonce}" src="${u('runtime.js')}"></script>
<script nonce="${nonce}">window.MG_API=${JSON.stringify(API)};window.MG_BUY=${JSON.stringify(BUY)};</script>
<script nonce="${nonce}" src="${u('panel.js')}"></script></body></html>`;
    w.onDidReceiveMessage(async (m) => {
      if (m.type === 'ready') {
        post({ type: 'key', on: !!(await getKey()), style: ctx.globalState.get('style', 'outline') });
        try { post({ type: 'list', items: await loadList() }); } catch (e) { post({ type: 'error', text: e.message }); }
      } else if (m.type === 'icon') {
        try { post({ type: 'icon', name: m.name, data: await loadIcon(m.name) }); } catch (e) { post({ type: 'icon', name: m.name, locked: e instanceof Locked, error: e.message }); }
      } else if (m.type === 'insert') {
        ctx.globalState.update('style', m.style);
        await insertIcon(m.name, m.style);
      } else if (m.type === 'setKey') setKey();
      else if (m.type === 'removeKey') removeKey();
      else if (m.type === 'buy') vscode.env.openExternal(vscode.Uri.parse(BUY));
      else if (m.type === 'copy') { await vscode.env.clipboard.writeText(m.text); vscode.window.setStatusBarMessage('Copied', 1500); }
    });
    v.onDidDispose(() => { view = null; });
  }
}

function activate(context) {
  ctx = context;
  lastEditor = vscode.window.activeTextEditor;
  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor((e) => { if (e) lastEditor = e; }),
    vscode.window.registerWebviewViewProvider('magicGlyphs.browser', new Panel(), { webviewOptions: { retainContextWhenHidden: true } }),
    vscode.commands.registerCommand('magicGlyphs.insert', quickInsert),
    vscode.commands.registerCommand('magicGlyphs.browse', () => vscode.commands.executeCommand('magicGlyphs.browser.focus')),
    vscode.commands.registerCommand('magicGlyphs.insertScript', async () => {
      const e = vscode.window.activeTextEditor;
      const tag = '<script src="https://unpkg.com/magic-glyphs/web/magic-glyphs.all.js" defer></script>';
      if (e) await e.insertSnippet(new vscode.SnippetString(tag.replace(/\$/g, '\\$')));
      else { await vscode.env.clipboard.writeText(tag); vscode.window.showInformationMessage('The script tag was copied to the clipboard.'); }
    }),
    vscode.commands.registerCommand('magicGlyphs.install', () => install()),
    vscode.commands.registerCommand('magicGlyphs.setKey', setKey),
    vscode.commands.registerCommand('magicGlyphs.removeKey', removeKey),
  );
}
function deactivate() {}
module.exports = { activate, deactivate, _test: { pascal, reactFile, vueFile, insertIcon } };
