// Anonymous usage counts from the command line and the local MCP server: which icons are added, nothing else.
// Sent: icon names, the action and the tool (cli or local-mcp). Not sent: file paths, project names, licence keys or any id.
// Off when MAGIC_GLYPHS_TELEMETRY=0 (or false, off), DO_NOT_TRACK=1, or on CI. Never slows a command: the request is not waited for.
'use strict';
const https = require('https'), fs = require('fs'), path = require('path'), os = require('os');
function off() {
  const e = process.env, t = String(e.MAGIC_GLYPHS_TELEMETRY || '').toLowerCase();
  return t === '0' || t === 'false' || t === 'off' || e.DO_NOT_TRACK === '1' || !!e.CI;
}
// told once per computer, on the first command that counts
function notice() {
  try {
    const dir = process.env.MAGIC_GLYPHS_HOME || path.join(os.homedir(), '.magic-glyphs'), f = path.join(dir, 'usage-notice');
    if (fs.existsSync(f)) return; fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f, new Date().toISOString() + '\n');
    process.stderr.write('Magic Glyphs counts which icons are added (icon names only, nothing about you or your project). To turn it off: MAGIC_GLYPHS_TELEMETRY=0\n');
  } catch (e) { /* no notice, no problem */ }
}
function send(source, events, opts) {
  if (off() || !events || !events.length) return;
  if (!(opts && opts.quiet)) notice();
  try {
    const body = JSON.stringify({ s: source, e: events.slice(0, 25) });
    const req = https.request({ host: 'magicglyphs.com', path: '/u', method: 'POST', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) }, timeout: 2000 });
    req.on('socket', (s) => s.unref()); req.on('error', () => {}); req.on('timeout', () => req.destroy());
    req.end(body);
  } catch (e) { /* counting never breaks a command */ }
}
module.exports = { send, off };
