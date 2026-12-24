// Builds the split runtime from web/runtime.js (which stays the one source, with everything in it):
//   web/runtime-core.js  drawing and motion. The sound engine is left out and loads the first time a page uses sound.
//   web/audio.js         the sound engine with the 100 built-in sounds: the part between /*@audio*/ and /*@/audio*/ in runtime.js.
//   web/audio-lean.js    the engine alone. Icons that carry their own sound (their q field) play at once; any other
//                        sound name fetches the table (audio-sounds.js) the first time it is asked for.
//   web/audio-sounds.js  the table of built-in sounds, the part between /*@sounds*/ and /*@/sounds*/.
// The core has small stand-ins for the engine: calls made before it arrives (sound on or off, volume, per-icon settings)
// are kept and replayed once it loads, and the visitor's first click or key press is remembered so sound can start.
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = fs.readFileSync(path.join(root, 'web', 'runtime.js'), 'utf8');
const a = src.indexOf('  /*@audio*/'), b = src.indexOf('  /*@/audio*/');
if (a < 0 || b < 0) throw new Error('split-runtime: the /*@audio*/ markers are missing from web/runtime.js');
const block = src.slice(a + '  /*@audio*/\n'.length, b);
const after = src.slice(b + '  /*@/audio*/\n'.length);

const STUB = String.raw`  // ---- sound: the engine (audio.js) loads the first time a page uses sound. Until it arrives these stand in for it. ----
  var AU=null,auWant=false,auWait=[],auQ=[],unlocked=false,soundAll=false,muted=false,vol=.7,hooked=false,STORE='magic-glyphs-sound';
  var auSrc=typeof document!=='undefined'&&document.currentScript&&document.currentScript.src||'';
  // audio.js next to this file, or window.MG_AUDIO_SRC. With a bundler, import 'magic-glyphs/audio' instead.
  function needAudio(){if(AU||auWant)return;
    // a bundler build (magic-glyphs, magic-glyphs/react, /vue) sets api.loadAudio to a dynamic import, so the engine becomes its own chunk
    if(typeof api.loadAudio==='function'){auWant=true;Promise.resolve().then(api.loadAudio).catch(function(e){auWant=false;if(typeof console!=='undefined')console.warn('magic-glyphs: could not load the sound engine ('+(e&&e.message||e)+'). Import "magic-glyphs/audio" to include it.')});return}
    if(typeof document==='undefined')return;var u=typeof window!=='undefined'&&window.MG_AUDIO_SRC||(auSrc?auSrc.split(/[?#]/)[0].replace(/([^\/]*)$/,function(f){return /\.min\.js$/.test(f)?'audio.min.js':'audio.js'}):'');if(!u)return;auWant=true;
    var s=document.createElement('script');s.src=u;s.async=true;s.onerror=function(){if(typeof console!=='undefined')console.warn('magic-glyphs: could not load the sound engine from '+u+'. Set window.MG_AUDIO_SRC, or import "magic-glyphs/audio".')};(document.head||document.documentElement).appendChild(s)}
  function whenAudio(){needAudio();return AU?Promise.resolve():new Promise(function(r){auWait.push(r)})}
  // sound cannot play before the visitor's first click or key press, so the engine waits for that or for the browser to be idle, whichever is first
  var auIdle=false;
  function idleAudio(){if(AU||auWant||auIdle)return;auIdle=true;if(typeof requestIdleCallback==='function')requestIdleCallback(needAudio,{timeout:4000});else setTimeout(needAudio,1500)}
  function gesture(){unlocked=true;needAudio()}
  function hook(){idleAudio();if(hooked||typeof document==='undefined')return;hooked=true;['pointerdown','keydown','touchstart'].forEach(function(e){document.addEventListener(e,gesture,{capture:true,passive:true})})}
  function wantsSound(el){if(el&&el.getAttribute&&el.getAttribute('sound')==='off')return false;var w=soundAll||!!(el&&el.hasAttribute&&el.hasAttribute('sound'));if(w)(unlocked?needAudio:idleAudio)();return w}
  function playFor(){return false}
  function playSound(){return false}
  function ensureAudio(){return null}
  function cleanDef(){return null}
  function load(src,c){return whenAudio().then(function(){return AU.load(src,c)})}
  function unlockAudio(){unlocked=true;needAudio()}
  function tell(){if(typeof document!=='undefined'&&document.dispatchEvent&&typeof CustomEvent==='function')document.dispatchEvent(new CustomEvent('magic-glyphs-sound',{detail:{on:soundAll&&!muted}}))}
  function setOn(on,keep){on=!!on;soundAll=on;muted=!on;if(on)hook();if(keep)try{localStorage.setItem(STORE,on?'on':'off')}catch(e){}tell();return on}
  // what each call returns before the engine is here; settings are queued and replayed into it
  var EARLY={enable:function(on){soundAll=on!==false;if(soundAll){muted=false;hook()}tell();return soundAll},enabled:function(){return soundAll&&!muted},
    toggle:function(on){return setOn(on===undefined?!(soundAll&&!muted):on,true)},
    remember:function(d){var v=null;try{v=localStorage.getItem(STORE)}catch(e){}return setOn(v?v==='on':!!d,false)},
    muted:function(){return muted},volume:function(v){if(typeof v==='number')vol=Math.max(0,Math.min(1,v));return vol},
    play:function(){hook();needAudio();return false},icon:function(){hook();needAudio();return false},set:function(){return api},get:function(){return null},
    defaults:function(o){var c={};for(var k in o||{})c[k]=o[k];return c},wav:function(){return null},names:function(){return []},groups:function(){return {}},collections:function(){return {}},
    add:function(){return api},builtIn:function(){return false},recipe:function(){return null},define:function(){return api},steps:function(){return null},check:function(){return null},unlocked:function(){return unlocked}};
  EARLY.ready=function(){return whenAudio()};
  var QUEUE={enable:1,toggle:1,remember:1,volume:1,set:1,defaults:1,add:1,define:1},LATER={render:1,preload:1};
  var soundApi={};
  Object.keys(EARLY).concat(['render','preload']).forEach(function(m){soundApi[m]=function(){var x=arguments;
    if(AU)return m==='ready'?Promise.resolve():AU.soundApi[m].apply(AU.soundApi,x);
    if(LATER[m])return whenAudio().then(function(){return AU.soundApi[m].apply(AU.soundApi,x)});
    if(QUEUE[m])auQ.push([m,x]);return EARLY[m].apply(null,x)}});
  // audio.js calls this with its engine; from then on everything goes straight to it
  function installAudio(f){if(AU)return;var E=f(REG,state,api);AU=E;
    wantsSound=E.wantsSound;hook=E.hook;playFor=E.playFor;playSound=E.playSound;ensureAudio=E.ensureAudio;cleanDef=E.cleanDef;load=E.load;unlockAudio=E.unlockAudio;
    auQ.forEach(function(q){E.soundApi[q[0]].apply(E.soundApi,q[1])});auQ=[];
    if(hooked)E.hook();if(unlocked){E.unlockAudio();E.ensureAudio()}
    for(var n in REG){var cu=REG[n].S&&REG[n].S.custom;if(cu&&typeof cu.src==='string'){var d=E.cleanDef(cu);if(d&&d.src)E.load(d.src).catch(function(){})}}
    auWait.forEach(function(r){r()});auWait=[]}
`;

let core = src.slice(0, a) + STUB + after;
core = core.replace('/*! Magic Glyphs runtime —', '/*! Magic Glyphs runtime (core: the sound engine loads on demand from audio.js) —');
// the core API offers the hook audio.js uses
const API = '  var api={sound:soundApi,';
if (!core.includes(API)) throw new Error('split-runtime: api object not found');
const ANCHOR = '\n  // --mg-bg set on the page root';
if (!core.includes(ANCHOR)) throw new Error('split-runtime: anchor comment not found');
core = core.replace(ANCHOR, '\n  api.__audio=installAudio;' + ANCHOR);
if (!core.includes('api.__audio=installAudio')) throw new Error('split-runtime: could not add the audio hook');

const audio = `/*! Magic Glyphs audio — the sound engine for magic-glyphs/core: synthesized sounds, per-icon settings, custom sounds. No dependencies. */
(function(root,engine){
  if(typeof module==='object'&&module.exports){module.exports=engine;var core=require('./runtime-core.js');if(core&&core.__audio)core.__audio(engine);return}
  if(root.MagicGlyphs&&root.MagicGlyphs.__audio)root.MagicGlyphs.__audio(engine);else (root.MG_AUDIO=engine);
})(typeof self!=='undefined'?self:this,function(REG,state,api){
  'use strict';
${block}  return {soundApi:soundApi,wantsSound:wantsSound,hook:hook,playFor:playFor,playSound:playSound,ensureAudio:ensureAudio,cleanDef:cleanDef,load:load,unlockAudio:unlockAudio};
});
`;
// a page that loads audio.js before the core: the core picks the engine up when it starts
core = core.replace('  api.__audio=installAudio;', "  api.__audio=installAudio;if(typeof self!=='undefined'&&self.MG_AUDIO)installAudio(self.MG_AUDIO);");

fs.writeFileSync(path.join(root, 'web', 'runtime-core.js'), core);
fs.writeFileSync(path.join(root, 'web', 'audio.js'), audio);

// ---- the engine alone, and the table on its own ----
const sa = block.indexOf('  /*@sounds*/'), sb = block.indexOf('  /*@/sounds*/');
if (sa < 0 || sb < 0) throw new Error('split-runtime: the /*@sounds*/ markers are missing');
const tableSrc = block.slice(sa, sb);
const data = new Function(tableSrc + '\nreturn {s:SND,g:GROUPS};')();
const LEAN = String.raw`  // engine-only build: the table of built-in sounds (audio-sounds.js) is fetched the first time a sound is asked for by a name
  // that no icon on the page carried. api.loadSounds (a dynamic import, set by the package entry) or a script next to this file.
  var SND={},GROUPS={},tableP=null,tableIn=false,HERE=typeof document!=='undefined'&&document.currentScript&&document.currentScript.src||'';
  function takeTable(d){d=d&&d.default||d;if(!d||!d.s)return;for(var n in d.s)if(!SND[n])SND[n]=d.s[n];for(var k in d.g)GROUPS[k]=d.g[k];tableIn=true}
  api.__sounds=takeTable;
  function moreSounds(){if(tableIn)return null;if(tableP)return tableP;
    if(typeof api.loadSounds==='function')return tableP=Promise.resolve().then(api.loadSounds).then(takeTable);
    var u=typeof window!=='undefined'&&window.MG_SOUNDS_SRC||(HERE?HERE.split(/[?#]/)[0].replace(/([^\/]*)$/,function(f){return /\.min\.js$/.test(f)?'audio-sounds.min.js':'audio-sounds.js'}):'');
    if(!u||typeof document==='undefined')return null;
    return tableP=new Promise(function(ok,no){var s=document.createElement('script');s.src=u;s.async=true;s.onload=ok;s.onerror=no;(document.head||document.documentElement).appendChild(s)})}
`;
const lean = audio.replace(tableSrc + '  /*@/sounds*/\n', LEAN).replace('/*! Magic Glyphs audio —', '/*! Magic Glyphs audio (engine only: built-in sounds load on demand from audio-sounds.js) —');
if (lean === audio || /bounce:\[/.test(lean)) throw new Error('split-runtime: could not take the sound table out');
fs.writeFileSync(path.join(root, 'web', 'audio-lean.js'), lean);
const lit = (v) => JSON.stringify(v).replace(/"([a-z][a-z0-9]*)":/g, '$1:').replace(/([\[,:-])0\./g, '$1.');
fs.writeFileSync(path.join(root, 'web', 'audio-sounds.js'), `/*! Magic Glyphs built-in sounds: the table for audio-lean.js. name -> [level, steps]. */
(function(root,d){if(typeof module==='object'&&module.exports){module.exports=d;return}if(root.MagicGlyphs&&root.MagicGlyphs.__sounds)root.MagicGlyphs.__sounds(d)})(typeof self!=='undefined'?self:this,${lit(data)});
`);
if (require.main === module) console.log('web/runtime-core.js', core.length, 'bytes; web/audio.js', audio.length, 'bytes');
