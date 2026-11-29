// Suggestions for a whole screen: an icon for each button, link and menu item, and a sound for what each one does.
// The purpose list is hand-written so the picks make sense in an interface, not just match a word.
const P = [
  { id: 'success', words: ['success', 'done', 'complete', 'completed', 'saved', 'paid', 'confirmed', 'approved', 'verified', 'sent successfully'], icons: ['check', 'badge-check'], sounds: [['success', 'bright and short, says "it worked"'], ['correct', 'a friendly two-note yes'], ['complete', 'a fuller finish for bigger moments']] },
  { id: 'error', words: ['error', 'failed', 'fail', 'invalid', 'declined', 'denied', 'wrong', 'rejected'], icons: ['warning', 'info'], sounds: [['error', 'clear but not harsh'], ['wrong', 'a short low "no"'], ['fail', 'heavier, for something that really broke']] },
  { id: 'warning', words: ['warning', 'caution', 'careful', 'attention', 'expiring', 'low'], icons: ['warning'], sounds: [['warning', 'gets attention without alarm'], ['softalert', 'quieter, for passive warnings'], ['nudge', 'a light tap on the shoulder']] },
  { id: 'delete', words: ['delete', 'remove', 'trash', 'discard', 'erase', 'clear'], icons: ['trash', 'trash-x'], sounds: [['crumple', 'paper scrunched and thrown away'], ['cut', 'quick and final'], ['woodtap', 'quiet, for frequent removals']] },
  { id: 'send', words: ['send', 'sent', 'sending', 'message sent', 'submit', 'submitted', 'post', 'publish', 'reply', 'share'], icons: ['send', 'share'], sounds: [['send', 'a whoosh away from you'], ['messageout', 'the familiar chat "sent"'], ['swish', 'lighter and quicker']] },
  { id: 'receive', words: ['message', 'inbox', 'chat', 'comment', 'reply received', 'new message'], icons: ['chat', 'mail'], sounds: [['messagein', 'the familiar chat "received"'], ['incoming', 'a soft arrival'], ['mailin', 'for email']] },
  { id: 'notify', words: ['notification', 'notifications', 'alert', 'alerts', 'bell', 'reminder', 'remind'], icons: ['bell', 'bell-alert'], sounds: [['ding', 'clean and classic'], ['chime', 'warmer and longer'], ['reminder', 'a gentle repeat']] },
  { id: 'like', words: ['like', 'love', 'favourite', 'favorite', 'heart', 'save for later', 'wishlist'], icons: ['heart', 'star', 'thumbs-up'], sounds: [['pop', 'small and happy'], ['heart', 'a soft game-like pickup'], ['sparkle', 'a twinkle for special moments']] },
  { id: 'cart', words: ['cart', 'add to cart', 'add to bag', 'basket', 'bag'], icons: ['cart', 'cart-plus', 'bag'], sounds: [['pickup', 'item picked up'], ['coin', 'feels like a reward'], ['pop', 'neutral and light']] },
  { id: 'buy', words: ['buy', 'checkout', 'pay', 'purchase', 'order', 'subscribe', 'upgrade'], icons: ['card', 'cart'], sounds: [['kaching', 'the cash register, for the payment itself'], ['coin', 'lighter, for small purchases'], ['success', 'when you would rather not suggest money']] },
  { id: 'copy', words: ['copy', 'copied', 'clipboard', 'duplicate'], icons: ['copy'], sounds: [['copy', 'made for copying'], ['tick2', 'tiny and quiet'], ['blip', 'a short confirmation']] },
  { id: 'paste', words: ['paste'], icons: ['clipboard'], sounds: [['paste', 'made for pasting']] },
  { id: 'toggle', words: ['toggle', 'switch', 'enable', 'disable', 'turn on', 'turn off', 'dark mode', 'theme', 'mute', 'unmute'], icons: ['toggle', 'sun', 'moon'], sounds: [['toggleon', 'for switching on'], ['toggleoff', 'for switching off'], ['lightswitch', 'a real switch']] },
  { id: 'open', words: ['open', 'expand', 'menu', 'more', 'show', 'details', 'options', 'dropdown'], icons: ['menu', 'chevron-down', 'ellipsis'], sounds: [['menuopen', 'made for opening menus'], ['expand', 'for panels that grow'], ['tap', 'neutral']] },
  { id: 'close', words: ['close', 'dismiss', 'cancel', 'hide', 'collapse', 'back'], icons: ['close', 'chevron-left', 'arrow-left'], sounds: [['menuclose', 'pairs with menuopen'], ['collapse', 'pairs with expand'], ['cancel', 'for cancelling an action']] },
  { id: 'upload', words: ['upload', 'attach', 'import', 'add file'], icons: ['upload', 'paperclip'], sounds: [['upload', 'made for uploads'], ['swooshup', 'rising'], ['rise', 'gentle']] },
  { id: 'download', words: ['download', 'export', 'save as', 'install'], icons: ['download'], sounds: [['download', 'made for downloads'], ['swooshdown', 'falling'], ['drop', 'lands in place']] },
  { id: 'refresh', words: ['refresh', 'reload', 'sync', 'retry', 'update', 'try again'], icons: ['refresh'], sounds: [['refreshed', 'made for refreshes'], ['syncing', 'for ongoing sync'], ['whoosh', 'quick turn']] },
  { id: 'save', words: ['save', 'keep', 'bookmark', 'pin'], icons: ['save', 'bookmark', 'pin'], sounds: [['save', 'made for saving'], ['pin', 'for pinning'], ['woodclick', 'quiet and solid']] },
  { id: 'search', words: ['search', 'find', 'filter', 'look up'], icons: ['search', 'filter'], sounds: [['scan', 'a quick sweep'], ['focus', 'soft, for focusing the field'], ['tap', 'neutral']] },
  { id: 'settings', words: ['settings', 'preferences', 'configure', 'account', 'profile'], icons: ['settings', 'user'], sounds: [['ratchet', 'a gear turning'], ['click', 'neutral'], ['tap', 'neutral and quiet']] },
  { id: 'login', words: ['log in', 'login', 'sign in', 'signin', 'unlock', 'continue with'], icons: ['log-in', 'lock-open', 'key'], sounds: [['unlock', 'a lock opening'], ['welcome', 'a warm greeting'], ['hello', 'lighter greeting']] },
  { id: 'logout', words: ['log out', 'logout', 'sign out', 'signout'], icons: ['log-out'], sounds: [['goodbye', 'a soft farewell'], ['lock', 'a lock closing'], ['menuclose', 'neutral']] },
  { id: 'next', words: ['next', 'continue', 'go', 'start', 'get started', 'forward', 'learn more', 'view all', 'see all'], icons: ['arrow-right', 'chevron-right'], sounds: [['swish', 'movement forward'], ['slidein', 'the next view arriving'], ['tap', 'neutral']] },
  { id: 'prev', words: ['previous', 'prev', 'return'], icons: ['arrow-left', 'chevron-left'], sounds: [['slideout', 'the view leaving'], ['swish', 'movement back']] },
  { id: 'add', words: ['add', 'new', 'create', 'plus', 'invite', 'compose'], icons: ['plus', 'user-plus'], sounds: [['pop', 'something appears'], ['bubblepop', 'playful'], ['grow', 'game-like']] },
  { id: 'edit', words: ['edit', 'rename', 'change', 'write'], icons: ['edit', 'pencil'], sounds: [['scribble', 'a pencil'], ['tap', 'neutral']] },
  { id: 'play', words: ['play', 'watch', 'listen', 'preview'], icons: ['play'], sounds: [['tap', 'out of the way of the media itself'], ['blip', 'short']] },
  { id: 'pause', words: ['pause', 'stop'], icons: ['pause'], sounds: [['tap', 'out of the way'], ['switchoff', 'clearly off']] },
  { id: 'celebrate', words: ['congrats', 'congratulations', 'celebrate', 'achievement', 'level up', 'unlocked', 'reward', 'win', 'welcome aboard'], icons: ['party-popper', 'trophy', 'sparkles'], sounds: [['tada', 'the classic'], ['fanfare', 'bigger'], ['levelup', 'game-like']] },
  { id: 'help', words: ['help', 'support', 'faq', 'contact', 'question', 'docs', 'guide'], icons: ['help', 'chat', 'book'], sounds: [['question', 'a curious rise'], ['soft', 'quiet']] },
  { id: 'home', words: ['home', 'dashboard', 'overview'], icons: ['home', 'grid'], sounds: [['tap', 'navigation should stay quiet'], ['tabswitch', 'for tab bars']] },
  { id: 'calendar', words: ['calendar', 'schedule', 'book', 'booking', 'date', 'event', 'appointment'], icons: ['calendar'], sounds: [['pageturn', 'a calendar page'], ['tap', 'neutral']] },
  { id: 'phone', words: ['call', 'phone', 'dial'], icons: ['phone'], sounds: [['callring', 'a ring'], ['tap', 'neutral']] },
  { id: 'email', words: ['email', 'mail', 'newsletter', 'subscribe to newsletter'], icons: ['mail'], sounds: [['mailout', 'sending mail'], ['send', 'a whoosh']] },
  { id: 'location', words: ['location', 'map', 'address', 'directions', 'near me', 'store locator'], icons: ['pin', 'map'], sounds: [['ping', 'a map ping'], ['drop', 'a pin dropping']] },
  { id: 'loading', words: ['loading', 'processing', 'please wait', 'uploading', 'saving'], icons: ['spinner', 'loader'], sounds: [['loading', 'made for waiting'], ['loaded', 'when it finishes']] },
  { id: 'tap', words: [], icons: [], sounds: [['tap', 'the neutral default for any button'], ['click', 'crisper'], ['softretroup', 'playful']] },
];
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
function purposeOf(label) {
  const t = ' ' + norm(label) + ' '; let best = null, bl = 0;
  for (const p of P) for (const w of p.words) if (t.includes(' ' + w + ' ') && w.length > bl) { best = p; bl = w.length; }
  return best;
}
// sounds for something the interface does, e.g. "payment failed" or "added to cart"
function sounds(L, purpose) {
  const p = purposeOf(purpose); const S = L.MG && L.MG.sound;
  // without the runtime (the hosted server) every listed sound is taken as built in; the tests check the list against the runtime
  const ok = (n) => !S || S.builtIn(n) || (S.steps && S.steps(n)), extra = (n) => !!S && !S.builtIn(n);
  if (p) return { purpose: p.id, sounds: p.sounds.filter(([n]) => ok(n)).map(([n, why]) => ({ sound: n, why, extraPack: extra(n) })) };
  // no known purpose: sounds whose names share a word with the request
  const words = norm(purpose).split(' ').filter((w) => w.length > 2), all = S ? [].concat(...Object.values(S.groups())) : [];
  const hits = all.filter((n) => words.some((w) => n.includes(w))).slice(0, 5);
  return { purpose: null, sounds: (hits.length ? hits : ['tap', 'click', 'pop']).map((n) => ({ sound: n, why: hits.length ? 'name matches your words' : 'a neutral default', extraPack: extra(n) })) };
}
// the labels in some UI code: button and link text, aria-labels, titles, menu items
function labels(code) {
  const out = [], seen = new Set(), add = (text, kind) => { const t = String(text).replace(/\{[^}]*\}/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim(); if (!t || t.length > 40 || !/[a-z]/i.test(t) || seen.has(t.toLowerCase())) return; seen.add(t.toLowerCase()); out.push({ text: t, kind }); };
  const tag = (names, kind) => { const re = new RegExp(`<(${names})\\b[^>]*>([\\s\\S]*?)</\\1>`, 'gi'); let m; while ((m = re.exec(code))) add(m[2], kind); };
  tag('button|Button|IconButton|ion-button|v-btn|mat-button', 'button');
  tag('a|Link|NuxtLink|RouterLink|router-link|NavLink', 'link');
  tag('MenuItem|DropdownMenuItem|DropdownMenu\\.Item|li|Tab|TabsTrigger|el-menu-item|ListItem', 'menu item');
  let m; const re = /(aria-label|title|label|tooltip)=["']([^"']{2,40})["']/g; while ((m = re.exec(code))) add(m[2], m[1]);
  return out.slice(0, 80);
}
function forUi(L, code) {
  const isFree = L.isFree;
  return labels(code).map((l) => {
    const p = purposeOf(l.text);
    let icons = p ? p.icons.filter((n) => L.known.has(n)) : [];
    if (!icons.length) icons = L.search(norm(l.text), { limit: 3 }).filter((x) => x.score >= 20).map((x) => x.name);
    const s = sounds(L, l.text);
    return { label: l.text, kind: l.kind, purpose: p ? p.id : null, icon: icons[0] || null, free: icons[0] ? isFree(icons[0]) : null, alternatives: icons.slice(1, 3), sound: (s.sounds[0] || {}).sound || 'tap', soundWhy: (s.sounds[0] || {}).why || '' };
  });
}
module.exports = { purposeOf, sounds, labels, forUi, PURPOSES: P };
