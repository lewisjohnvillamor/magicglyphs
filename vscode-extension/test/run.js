// Runs the extension against a stand-in for the VS Code API: inserts icons into React, Vue, HTML and Dart files
// in a temporary project and prints what was written.
const Module = require('module'), fs = require('fs'), os = require('os'), path = require('path');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-ext-'));
fs.mkdirSync(path.join(root, 'src', 'app'), { recursive: true });
fs.writeFileSync(path.join(root, 'tsconfig.json'), '{}');
const log = [];
class Position { constructor(l, c) { this.line = l; this.character = c; } }
class Uri { constructor(p) { this.fsPath = p; this.path = p; } static file(p) { return new Uri(p); } static joinPath(u, ...s) { return new Uri(path.join(u.fsPath, ...s)); } static parse(s) { return new Uri(s); } }
function makeEditor(file, lang, text) {
  const doc = { uri: Uri.file(file), languageId: lang, text,
    getText() { return this.text; },
    positionAt(off) { const pre = this.text.slice(0, off).split('\n'); return new Position(pre.length - 1, pre[pre.length - 1].length); },
    offsetAt(p) { const ls = this.text.split('\n'); let o = 0; for (let i = 0; i < p.line; i++) o += ls[i].length + 1; return o + p.character; } };
  let cursor = text.indexOf('|'); doc.text = text.replace('|', '');
  return { document: doc,
    insertSnippet(s) { doc.text = doc.text.slice(0, cursor) + s.value + doc.text.slice(cursor); cursor += s.value.length; return true; },
    edit(fn) { fn({ insert(p, t) { const o = doc.offsetAt(p); doc.text = doc.text.slice(0, o) + t + doc.text.slice(o); if (o <= cursor) cursor += t.length; } }); return true; } };
}
let active = null; const secrets = new Map(); let clip = '';
const vscode = {
  Position, Uri, SnippetString: class { constructor(v) { this.value = v; } }, RelativePattern: class {},
  window: { get activeTextEditor() { return active; }, showInformationMessage: async (...a) => { log.push('info: ' + a[0]); }, showWarningMessage: async (...a) => { log.push('warn: ' + a[0]); }, showErrorMessage: async (m) => { log.push('error: ' + m); }, createTerminal: () => ({ show() {}, sendText(t) { log.push('terminal: ' + t); } }), setStatusBarMessage() {}, onDidChangeActiveTextEditor: () => ({}), registerWebviewViewProvider: () => ({}) },
  workspace: { getConfiguration: () => ({ get: (k) => (k === 'sound' ? true : '') }), getWorkspaceFolder: () => ({ uri: Uri.file(root) }), workspaceFolders: [{ uri: Uri.file(root) }], findFiles: async () => [],
    fs: { stat: async (u) => fs.statSync(u.fsPath), createDirectory: async (u) => fs.mkdirSync(u.fsPath, { recursive: true }), writeFile: async (u, b) => fs.writeFileSync(u.fsPath, b), readFile: async (u) => fs.readFileSync(u.fsPath) } },
  env: { clipboard: { writeText: async (t) => { clip = t; } }, openExternal() {} },
  commands: { registerCommand: () => ({}), executeCommand() {} },
};
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vscode : orig.call(this, r, ...a); };
const ext = require('../extension.js');
const ctx = { subscriptions: [], extensionUri: Uri.file(path.join(__dirname, '..')), secrets: { get: async (k) => secrets.get(k), store: async (k, v) => secrets.set(k, v), delete: async (k) => secrets.delete(k) }, globalState: { get: (k, d) => d, update() {} } };
ext.activate(ctx);
const insert = ext._test.insertIcon;
(async () => {
  active = makeEditor(path.join(root, 'src', 'app', 'page.tsx'), 'typescriptreact', "import Link from 'next/link';\n\nexport default function Page() {\n  return <main>|</main>;\n}\n");
  await insert('bell', 'duotone'); await insert('heart', 'outline');
  console.log('--- page.tsx\n' + active.document.text);
  console.log('files:', fs.readdirSync(path.join(root, 'src', 'components', 'magic-glyphs')));
  console.log(fs.readFileSync(path.join(root, 'src/components/magic-glyphs/BellGlyph.tsx'), 'utf8').split('\n').slice(0, 2).join('\n'));
  active = makeEditor(path.join(root, 'src', 'App.vue'), 'vue', "<script setup>\nimport { ref } from 'vue';\n</script>\n\n<template>\n  <div>|</div>\n</template>\n");
  await insert('rocket', 'solid');
  console.log('--- App.vue\n' + active.document.text);
  active = makeEditor(path.join(root, 'index.html'), 'html', '<body>\n  |\n</body>\n');
  await insert('bell', 'outline'); await insert('lathe', 'outline');
  console.log('--- index.html\n' + active.document.text);
  active = makeEditor(path.join(root, 'lib', 'main.dart'), 'dart', 'void main() {|}');
  await insert('rocket', 'glass');
  console.log('--- dart clipboard: ' + clip);
  console.log('--- log\n' + log.join('\n'));
  fs.rmSync(root, { recursive: true });
})().catch((e) => { console.error(e); process.exit(1); });
