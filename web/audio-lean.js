/*! Magic Glyphs audio (engine only: built-in sounds load on demand from audio-sounds.js) — the sound engine for magic-glyphs/core: synthesized sounds, per-icon settings, custom sounds. No dependencies. */
(function(root,engine){
  if(typeof module==='object'&&module.exports){module.exports=engine;var core=require('./runtime-core.js');if(core&&core.__audio)core.__audio(engine);return}
  if(root.MagicGlyphs&&root.MagicGlyphs.__audio)root.MagicGlyphs.__audio(engine);else (root.MG_AUDIO=engine);
})(typeof self!=='undefined'?self:this,function(REG,state,api){
  'use strict';
  // ---- sound: small synthesized effects, off until asked for. Stereo position follows where the icon sits on screen. ----
  // Every sound can be shaped per icon: volume (0-2), pitch (semitones, -12..12), speed (0.5-2), tone (-1 softer .. 1 brighter),
  // pan (0 = centred, 1 = follows the icon across the screen) and delay (ms; "auto" lines impact sounds up with the motion).
  var AC=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext),ctx=null,master=null,soundAll=false,unlocked=false,vol=.7,hooked=false;
  var muted=false,cur=null,DEF={volume:1,pitch:0,speed:1,tone:0,pan:1,move:1,space:1,delay:'auto'},PER={};
  function noiseFor(c){if(!c._mgNoise){var b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;c._mgNoise=b}return c._mgNoise}
  function ensureAudio(){if(!AC)return null;try{
      if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=vol;master.connect(ctx.destination)}
      if(ctx.state==='suspended'&&ctx.resume){var pr=ctx.resume();if(pr&&pr.catch)pr.catch(function(){})}
    }catch(e){return null}return ctx}
  // browsers only allow audio after a click or key press; hover alone is not enough
  function hook(){if(hooked||typeof document==='undefined')return;hooked=true;var un=function(){unlocked=true;ensureAudio()};
    document.addEventListener('pointerdown',un,true);document.addEventListener('keydown',un,true)}
  // tone and noise read the context, pitch, speed and start time of the sound being rendered from cur
  function tone(out,f,t,dur,g,type,f2){var C=cur.C,o=C.createOscillator(),a=C.createGain(),at=cur.t0+t/cur.sp,du=dur/cur.sp,pm=cur.pm;
    o.type=type||'sine';o.frequency.setValueAtTime(f*pm,at);if(f2)o.frequency.exponentialRampToValueAtTime(f2*pm,at+du);
    a.gain.setValueAtTime(.0001,at);a.gain.exponentialRampToValueAtTime(g,at+Math.min(.006,du/3));a.gain.exponentialRampToValueAtTime(.0001,at+du);
    o.connect(a);a.connect(out);o.start(at);o.stop(at+du+.05)}
  function noise(out,f,f2,t,dur,g,q){var C=cur.C,s=C.createBufferSource(),b=C.createBiquadFilter(),a=C.createGain(),at=cur.t0+t/cur.sp,du=dur/cur.sp,pm=cur.pm;
    s.buffer=noiseFor(C);s.loop=true;b.type='bandpass';b.Q.value=q||1.2;b.frequency.setValueAtTime(Math.min(f*pm,18000),at);b.frequency.exponentialRampToValueAtTime(Math.min(f2*pm,18000),at+du);
    a.gain.setValueAtTime(.0001,at);a.gain.exponentialRampToValueAtTime(g,at+du*.3);a.gain.exponentialRampToValueAtTime(.0001,at+du);
    s.connect(b);b.connect(a);a.connect(out);s.start(at);s.stop(at+du+.05)}
  // The built-in sounds are data: name -> [level, steps]. A step is [wave 0-3, hz, start, length, level, end hz?] for a tone
  // (waves in WAVE order) or [4, hz, end hz, start, length, level, q?] for filtered noise. An icon can carry its own sound's entry
  // (its q field: [name, level, steps]), so a page that loads the engine without the table still plays it.
  var WAVE=['sine','triangle','square','sawtooth'];
  function play1(out,st){for(var i=0;i<st.length;i++){var x=st[i];x[0]===4?noise(out,x[1],x[2],x[3],x[4],x[5],x[6]):tone(out,x[1],x[2],x[3],x[4],WAVE[x[0]],x[5])}}
  // table steps <-> the ['t', ...] / ['n', ...] steps that sound.define and the icon maker use
  function longSteps(st){return st.map(function(x){return x[0]===4?['n',x[1],x[2],x[3],x[4],x[5],x[6]||1.2]:['t',x[1],x[2],x[3],x[4],WAVE[x[0]]].concat(x[5]?[x[5]]:[])})}
  function shortSteps(st){return st.map(function(x){return x[0]==='n'?[4,x[1],x[2],x[3],x[4],x[5]].concat(x[6]&&x[6]!==1.2?[x[6]]:[]):[Math.max(0,WAVE.indexOf(x[5]||'sine')),x[1],x[2],x[3],x[4]].concat(x[6]?[x[6]]:[])})}
  // engine-only build: the table of built-in sounds (audio-sounds.js) is fetched the first time a sound is asked for by a name
  // that no icon on the page carried. api.loadSounds (a dynamic import, set by the package entry) or a script next to this file.
  var SND={},GROUPS={},tableP=null,tableIn=false,HERE=typeof document!=='undefined'&&document.currentScript&&document.currentScript.src||'';
  function takeTable(d){d=d&&d.default||d;if(!d||!d.s)return;for(var n in d.s)if(!SND[n])SND[n]=d.s[n];for(var k in d.g)GROUPS[k]=d.g[k];tableIn=true}
  api.__sounds=takeTable;
  function moreSounds(){if(tableIn)return null;if(tableP)return tableP;
    if(typeof api.loadSounds==='function')return tableP=Promise.resolve().then(api.loadSounds).then(takeTable);
    var u=typeof window!=='undefined'&&window.MG_SOUNDS_SRC||(HERE?HERE.split(/[?#]/)[0].replace(/([^\/]*)$/,function(f){return /\.min\.js$/.test(f)?'audio-sounds.min.js':'audio-sounds.js'}):'');
    if(!u||typeof document==='undefined')return null;
    return tableP=new Promise(function(ok,no){var s=document.createElement('script');s.src=u;s.async=true;s.onload=ok;s.onerror=no;(document.head||document.documentElement).appendChild(s)})}
  var num=function(v,d,lo,hi){v=parseFloat(v);return isFinite(v)?Math.max(lo,Math.min(hi,v)):d};
  // ---- custom sounds: a designed synth (a list of steps) or an audio file, attached to an icon (S.custom) or named with sound.define ----
  // a step is ['t', hz, start s, length s, level 0-1, wave, end hz?] for a tone or ['n', hz, end hz, start s, length s, level 0-1, q?] for filtered noise
  var WAVES={sine:1,triangle:1,square:1,sawtooth:1},DEFS={},BUFS={},LOADING={},EXTRA={},EXTRA_GROUPS={},COLLS={};
  var fin=function(v,lo,hi){return typeof v==='number'&&isFinite(v)&&v>=lo&&v<=hi};
  function cleanSteps(a){if(!Array.isArray(a)||!a.length||a.length>48)return null;var out=[];
    for(var i=0;i<a.length;i++){var x=a[i];if(!Array.isArray(x))return null;
      if(x[0]==='t'&&fin(x[1],20,20000)&&fin(x[2],0,2.5)&&fin(x[3],.005,2.5)&&fin(x[4],.001,1)&&WAVES[x[5]||'sine']&&(x[6]===undefined||x[6]===null||fin(x[6],20,20000)))out.push(['t',x[1],x[2],x[3],x[4],x[5]||'sine'].concat(x[6]?[x[6]]:[]));
      else if(x[0]==='n'&&fin(x[1],20,20000)&&fin(x[2],20,20000)&&fin(x[3],0,2.5)&&fin(x[4],.005,2.5)&&fin(x[5],.001,1)&&(x[6]===undefined||fin(x[6],.1,30)))out.push(['n',x[1],x[2],x[3],x[4],x[5],x[6]||1.2]);
      else return null}return out}
  // audio may be a data: URI (what the icon maker stores) or a URL your page can fetch
  function cleanDef(d){if(!d||typeof d!=='object')return null;if(d.synth){var st=cleanSteps(d.synth);if(!st)return null;var c={synth:st};if(fin(d.gain,.05,6))c.gain=d.gain;return c}
    if(typeof d.src==='string'&&d.src.length<=1500000&&(/^data:audio\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/.test(d.src)||/^(https?:)?\/\/|^\.{0,2}\//.test(d.src)))return{src:d.src};return null}
  function bytes(src){if(src.slice(0,5)==='data:'){var b=atob(src.slice(src.indexOf(',')+1)),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return Promise.resolve(u.buffer)}
    return fetch(src).then(function(r){if(!r.ok)throw new Error('Could not load the sound '+src+' ('+r.status+').');return r.arrayBuffer()})}
  // decode once and keep it; level it so a quiet or loud recording plays at about the same level as the built-in sounds
  function load(src,c){if(BUFS[src])return Promise.resolve(BUFS[src]);if(LOADING[src])return LOADING[src];
    var dc=c||(typeof window!=='undefined'&&(window.OfflineAudioContext||window.webkitOfflineAudioContext)?new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100):ensureAudio());
    if(!dc)return Promise.reject(new Error('Audio is not available here.'));
    return LOADING[src]=bytes(src).then(function(ab){return new Promise(function(ok,no){var pr=dc.decodeAudioData(ab,ok,no);if(pr&&pr.then)pr.then(ok,no)})}).then(function(buf){
      var pk=0;for(var ch=0;ch<buf.numberOfChannels;ch++){var d=buf.getChannelData(ch);for(var i=0;i<d.length;i+=2){var a=d[i]<0?-d[i]:d[i];if(a>pk)pk=a}}
      delete LOADING[src];return BUFS[src]={buf:buf,gain:pk>1e-4?Math.min(6,.45/pk):1}},function(e){delete LOADING[src];throw e})}
  function sample(out,b){var C=cur.C,s=C.createBufferSource(),a=C.createGain();s.buffer=b.buf;if(s.playbackRate)s.playbackRate.value=cur.pm*cur.sp;a.gain.value=b.gain;s.connect(a);a.connect(out);s.start(cur.t0)}
  // the definition behind a sound name, if it is not built in
  // an icon may carry the steps of a sound from the extra pack, so it plays even where the pack is not loaded
  function defOf(o){return o.sound==='custom'?o.custom:DEFS[o.sound]||(o.custom&&!SND[o.sound]?o.custom:null)}
  // an icon's own copy of its sound, q = [name, level, steps]: taken into the table if the name is not there yet
  function takeQ(q){if(!Array.isArray(q)||typeof q[0]!=='string'||SND[q[0]]||DEFS[q[0]]||!/^[a-z0-9-]{1,40}$/.test(q[0])||!fin(q[1],.05,6)||!Array.isArray(q[2]))return;
    var st;try{st=cleanSteps(longSteps(q[2]))}catch(e){st=null}if(st)SND[q[0]]=[q[1],shortSteps(st)]}
  function synthFn(st){return function(o){st.forEach(function(x){x[0]==='t'?tone(o,x[1],x[2],x[3],x[4],x[5],x[6]):noise(o,x[1],x[2],x[3],x[4],x[5],x[6])})}}
  // settings for one play: defaults < sound.set(icon) < the icon's own data (ic.S) < attributes on the element
  function settings(ic,el,extra){var o={},k;for(k in DEF)o[k]=DEF[k];
    var add=function(x){if(x)for(var k in x)if(x[k]!==undefined&&x[k]!==null&&x[k]!=='')o[k]=x[k]};
    if(ic){add(PER[ic.n]);add(ic.S)}
    if(el&&el.getAttribute)add({sound:el.getAttribute('sound-name'),volume:el.getAttribute('sound-volume'),pitch:el.getAttribute('sound-pitch'),speed:el.getAttribute('sound-speed'),tone:el.getAttribute('sound-tone'),pan:el.getAttribute('sound-pan'),move:el.getAttribute('sound-move'),space:el.getAttribute('sound-space'),delay:el.getAttribute('sound-delay'),src:el.getAttribute('sound-src')});
    add(extra);o.sound=o.sound||(ic&&ic.s)||null;
    if(o.src){o.custom=cleanDef({src:o.src});o.sound='custom';delete o.src}else if(o.custom)o.custom=cleanDef(o.custom);
    o.volume=num(o.volume,1,0,2);o.pitch=num(o.pitch,0,-12,12);o.speed=num(o.speed,1,.5,2);o.tone=num(o.tone,0,-1,1);o.pan=num(o.pan,1,0,1);o.move=num(o.move,1,0,1);o.space=num(o.space,1,0,1);
    o.delay=o.delay==='auto'?(ic?beat(ic,o.sound):0):num(o.delay,0,0,2000);return o}
  // impact sounds wait for the moment of impact. The animations mark it: a reaction (a squash, a tray dipping, a lid jumping)
  // is a part of the motion that starts later than the rest; its start time is when the hit happens. No reaction: play at once.
  var IMPACT={thump:1,knock:1,drop:1,bounce:1,clank:1,crunch:1};
  function beat(ic,name){if(!IMPACT[name]||!ic.A)return 0;if(ic._beat!==undefined)return ic._beat;var hit=0;
    ic.A.forEach(function(a){var t=a.k&&a.k[0]&&a.k[0][0];if(t>40&&t<600&&(!hit||t<hit))hit=t});
    return ic._beat=hit}
  // The icon's overall movement while it plays, sampled 60 times a second in icon units (an icon is 24 wide), worked out once per
  // icon from the same springs that draw it: x and y are the average travel of its moving parts (a part that turns about a pivot
  // away from the icon's centre sways, like a bell on its hook), z is how much the icon grows (it comes closer). null if it barely moves.
  function path(ic){if(!ic||!ic.A)return null;if(ic._path!==undefined)return ic._path;
    var s=state(ic),org=api.origins(ic),xs=[],ys=[],zs=[],mx=0,my=0,mz=0;s.start();
    for(var i=0;i<150;i++){var acc=s.step(1/60);if(!acc)break;var n=0,x=0,y=0,z=0;
      for(var k in acc){var v=acc[k],o=org[k+'|r']||org[k+'|s']||[12,12],ax=12-o[0],ay=12-o[1],r=v.r*Math.PI/180;
        x+=v.tx+(r?Math.cos(r)*ax-Math.sin(r)*ay-ax:0);y+=v.ty+(r?Math.sin(r)*ax+Math.cos(r)*ay-ay:0);z+=v.s+(v.sx+v.sy)/2;n++}
      x/=n||1;y/=n||1;z/=n||1;xs.push(x);ys.push(y);zs.push(z);mx=Math.max(mx,Math.abs(x));my=Math.max(my,Math.abs(y));mz=Math.max(mz,Math.abs(z))}
    return ic._path=mx>.8||my>.8||mz>.04?{x:mx>.8?xs:null,y:my>.8?ys:null,z:mz>.04?zs:null}:null}
  // spatial sound: the level that makes a sound straight ahead about as loud as it is in plain stereo
  var SPACE_GAIN=1.25;
  // automation along the path: one point every 1/60 s from the moment the motion starts
  function follow(param,t0,vals,fn){param.setValueAtTime(fn(vals[0]),t0);for(var i=1;i<vals.length;i++)param.linearRampToValueAtTime(fn(vals[i]),t0+i/60)}
  // build the sound graph into any audio context: volume and tone, then position. mv (optional) is the icon's movement.
  // With space (the default) the sound is placed in 3D around the listener: left and right from where the icon sits and how it
  // travels, up and down with its height on screen and its rise or fall, nearer as it grows.
  // With space 0, or where the browser has no 3D panner, it is plain stereo: sideways motion sweeps left and right.
  // Rising motion brightens the sound a little either way.
  function render(c,dest,o,pan,mv,elev){var def=defOf(o),fn=def?(def.synth?synthFn(def.synth):def.src&&BUFS[def.src]?function(g){sample(g,BUFS[def.src])}:null):SND[o.sound]?function(g){play1(g,SND[o.sound][1])}:null;if(!fn)return false;
    var g=c.createGain();g.gain.value=(def?def.gain||1:SND[o.sound][0])*o.volume;var node=g;
    if(o.tone<0){var lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=20000*Math.pow(2,o.tone*5);lp.Q.value=.5;g.connect(lp);node=lp}
    else if(o.tone>0){var hs=c.createBiquadFilter();hs.type='highshelf';hs.frequency.value=2500;hs.gain.value=o.tone*9;g.connect(hs);node=hs}
    var mvx=mv&&mv.x&&o.move?mv.x:null,mvy=mv&&mv.y&&o.move?mv.y:null,mvz=mv&&mv.z&&o.move?mv.z:null,clip=function(v){return Math.max(-1,Math.min(1,v))};
    if(mvy&&c.createBiquadFilter){var lift=c.createBiquadFilter();lift.type='highshelf';lift.frequency.value=3000;
      follow(lift.gain,c.currentTime,mvy,function(y){return Math.max(-6,Math.min(6,-y/24*40*o.move))});node.connect(lift);node=lift}
    var P=o.space&&c.createPanner?c.createPanner():null;
    if(P&&P.positionX&&P.positionX.setValueAtTime){var t=c.currentTime,sp=o.space;P.panningModel='HRTF';P.distanceModel='inverse';P.refDistance=1;P.rolloffFactor=1;
      // metres around a listener at the centre, facing the screen: x to the right, y up, the screen 1.5 m ahead
      var X=function(x){return clip(pan+x/24*1.8*o.move)*1.9*sp},Y=function(y){return clip((elev||0)-y/24*1.6*o.move)*.9*sp},Z=function(z){return -Math.max(.95,Math.min(2.2,1.5/(1+z*o.move*sp)))};
      P.positionX.setValueAtTime(X(0),t);P.positionY.setValueAtTime(Y(0),t);P.positionZ.setValueAtTime(Z(0),t);
      if(mvx)follow(P.positionX,t,mvx,X);if(mvy)follow(P.positionY,t,mvy,Y);if(mvz)follow(P.positionZ,t,mvz,Z);
      var mk=c.createGain(),out=mk,eq=c.createBiquadFilter();mk.gain.value=SPACE_GAIN;
      // the 3D panner dulls everything above the low notes; this shelf gives the brightness back so a sound keeps its character
      eq.type='highshelf';eq.frequency.value=900;eq.gain.value=5.5;node.connect(eq);eq.connect(P);P.connect(mk);
      // low sounds carry little direction through the 3D panner alone, so a gentle level pan follows the same path and keeps left and right clear on small speakers
      if(c.createStereoPanner&&(pan||mvx)){var lv=c.createStereoPanner(),LV=function(x){return clip(pan+x/24*1.8*o.move)*.55*sp};lv.pan.setValueAtTime(LV(0),t);if(mvx)follow(lv.pan,t,mvx,LV);mk.connect(lv);out=lv}
      out.connect(dest);
    }
    else if(c.createStereoPanner&&(pan||mvx)){var p=c.createStereoPanner();p.pan.setValueAtTime(clip(pan),c.currentTime);
      if(mvx)follow(p.pan,c.currentTime,mvx,function(x){return clip(pan+x/24*1.8*o.move)});node.connect(p);p.connect(dest)}else node.connect(dest);
    cur={C:c,pm:Math.pow(2,o.pitch/12),sp:o.speed,t0:c.currentTime+o.delay/1000};try{fn(g)}finally{cur=null}return true}
  // sound="off" on an element always wins, so decorative or autoplaying icons stay silent even when sound is on for the page
  function wantsSound(el){if(el&&el.getAttribute&&el.getAttribute('sound')==='off')return false;return soundAll||!!(el&&el.hasAttribute&&el.hasAttribute('sound'))}
  function playFor(ic,el,extra){if(muted||!unlocked||!ensureAudio())return false;if(ic&&ic.q)takeQ(ic.q);var o=settings(ic,el,extra);if(!o.sound||!o.volume)return false;
    var def=defOf(o);
    if(!def&&!SND[o.sound]){var more=moreSounds();if(!more)return false;var t0=Date.now();more.then(function(){if(Date.now()-t0<700&&SND[o.sound])playFor(ic,el,extra)},function(){});return true}if(def&&def.src&&!BUFS[def.src]){var asked=Date.now();load(def.src).then(function(){if(Date.now()-asked<700)playFor(ic,el,extra)},function(e){if(typeof console!=='undefined')console.warn('magic-glyphs: '+e.message)});return true}
    var pan=0,r=null;if(o.pan&&el&&el.getBoundingClientRect&&typeof innerWidth==='number'&&innerWidth>0){r=el.getBoundingClientRect();pan=((r.left+r.width/2)/innerWidth*2-1)*.85*o.pan}
    var still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    var elev=0;if(o.pan&&r&&typeof innerHeight==='number'&&innerHeight>0)elev=-((r.top+r.height/2)/innerHeight*2-1)*.45*o.pan;
    // at:[x,y] places the sound yourself, each from -1 to 1 (left to right, bottom to top), in place of the element's spot on screen
    if(o.at&&o.at.length>1&&isFinite(o.at[0])&&isFinite(o.at[1])){pan=Math.max(-1,Math.min(1,+o.at[0]))*.85;elev=Math.max(-1,Math.min(1,+o.at[1]))*.45}
    try{return render(ctx,master,o,pan,still?null:path(ic),elev)}catch(e){return false}}
  function playSound(name,el,extra){var x={sound:name};if(extra)for(var k in extra)x[k]=extra[k];return playFor(null,el,x)}
  // the visitor's own choice: muted silences every icon, even ones with the sound attribute, and is remembered in this browser
  var STORE='magic-glyphs-sound';
  function tell(){if(typeof document!=='undefined'&&document.dispatchEvent&&typeof CustomEvent==='function')document.dispatchEvent(new CustomEvent('magic-glyphs-sound',{detail:{on:soundAll&&!muted}}))}
  function setOn(on,keep){on=!!on;soundAll=on;muted=!on;if(on)hook();if(keep)try{localStorage.setItem(STORE,on?'on':'off')}catch(e){}tell();return on}
  var soundApi={enable:function(on){soundAll=on!==false;if(soundAll){muted=false;hook()}tell();return soundAll},enabled:function(){return soundAll&&!muted},
    // a mute switch for visitors: on and off are remembered; remember() applies the stored choice (or the default you give)
    toggle:function(on){return setOn(on===undefined?!(soundAll&&!muted):on,true)},
    remember:function(defaultOn){var v=null;try{v=localStorage.getItem(STORE)}catch(e){}return setOn(v?v==='on':!!defaultOn,false)},
    muted:function(){return muted},
    volume:function(v){if(typeof v==='number'){vol=Math.max(0,Math.min(1,v));if(master)master.gain.value=vol}return vol},
    // play a sound by name, with optional settings: sound.play('chime', el, {pitch:3})
    play:function(name,el,opts){hook();return playSound(name,el,opts)},
    // play an icon's own sound with its settings: sound.icon('send', el)
    icon:function(name,el,opts){hook();return playFor(REG[name]||{n:name},el,opts)},
    // settings for every use of an icon: sound.set('send', {sound:'whoosh', pitch:-2}); sound.set('send', null) clears
    set:function(name,o){if(o===null)delete PER[name];else PER[name]=o;return api},
    get:function(name,el){return settings(REG[name]||{n:name},el)},
    defaults:function(o){if(o)for(var k in o)if(k in DEF)DEF[k]=o[k];var c={};for(var k2 in DEF)c[k2]=DEF[k2];return c},
    // render to an AudioBuffer offline (no click needed), for previews, tests and exporting audio
    render:function(name,opts,Offline){var OAC=Offline||typeof window!=='undefined'&&(window.OfflineAudioContext||window.webkitOfflineAudioContext);if(!OAC)return Promise.reject(new Error('Offline audio is not available here.'));
      var o=REG[name]?settings(REG[name],null,opts):settings(null,null,Object.assign({sound:name},opts||{}));var c=new OAC(2,Math.ceil(44100*(2.6+o.delay/1000)),44100);
      if(REG[name]&&REG[name].q)takeQ(REG[name].q);var need=!defOf(o)&&!SND[o.sound]&&moreSounds();return (need||Promise.resolve()).then(function(){var def=defOf(o);return def&&def.src?load(def.src,c):null}).then(function(){
        if(!render(c,c.destination,o,(opts&&opts.panTo)||0,REG[name]&&o.move?path(REG[name]):null))throw new Error(o.sound==='custom'?'This icon\'s own sound is missing or not valid.':'No sound named "'+o.sound+'".');return c.startRendering()})},
    // encode a rendered buffer as a 16-bit stereo WAV file (ArrayBuffer), trimming the silence at the end
    wav:function(buf){var L=buf.getChannelData(0),R=buf.numberOfChannels>1?buf.getChannelData(1):L,n=L.length;
      while(n>1&&Math.abs(L[n-1])<1e-4&&Math.abs(R[n-1])<1e-4)n--;n=Math.min(L.length,n+Math.round(buf.sampleRate*.02));
      var ab=new ArrayBuffer(44+n*4),v=new DataView(ab),w=function(o,t){for(var i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
      w(0,'RIFF');v.setUint32(4,36+n*4,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);
      v.setUint32(24,buf.sampleRate,true);v.setUint32(28,buf.sampleRate*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*4,true);
      for(var i=0,o=44;i<n;i++,o+=4){v.setInt16(o,Math.max(-1,Math.min(1,L[i]))*32767,true);v.setInt16(o+2,Math.max(-1,Math.min(1,R[i]))*32767,true)}return ab},
    names:function(){moreSounds();return Object.keys(SND).concat(Object.keys(DEFS))},
    // the built-in sounds by family: {interface:[...], alerts:[...], ...}
    groups:function(){var g={},k;for(k in GROUPS)g[k]=GROUPS[k].slice();for(k in EXTRA_GROUPS)g[k]=(g[k]||[]).concat(EXTRA_GROUPS[k]);
      var mine=Object.keys(DEFS).filter(function(n){return !EXTRA[n]});if(mine.length)g.yours=mine;return g},
    // add a pack of sounds, like the extra pack in magic-glyphs/sounds: {groups:{family:[names]}, sounds:{name:steps}}
    add:function(pack){if(!pack||!pack.sounds)return api;var n,c;for(n in pack.sounds){if(SND[n]||!/^[a-z0-9-]{1,40}$/.test(n))continue;c=cleanDef({synth:pack.sounds[n]});if(c){DEFS[n]=c;EXTRA[n]=1}}
      for(var co in pack.collections||{})COLLS[co]=pack.collections[co];
      for(var g in pack.groups||{}){var have=EXTRA_GROUPS[g]||[];EXTRA_GROUPS[g]=have.concat((pack.groups[g]||[]).filter(function(x){return EXTRA[x]&&have.indexOf(x)<0}))}return api},
    // curated matching sets from the extra pack: {soft:{label, note, roles:{success:'soft-success', ...}}, ...}
    collections:function(){moreSounds();return JSON.parse(JSON.stringify(COLLS))},
    // true for the 100 sounds built into the runtime
    builtIn:function(name){return !!SND[name]},
    // a built-in sound as an icon can carry it (the icon's q field): [name, level, steps], or null
    recipe:function(name){var e=SND[name];return e?[name,e[0],JSON.parse(JSON.stringify(e[1]))]:null},
    // your own sound under a name: sound.define('pling', {src:'/sounds/pling.mp3'}) or {synth:[['t',880,0,.2,.3,'sine']]}; null removes it
    define:function(name,d){if(!/^[a-z0-9-]{1,40}$/.test(name)||SND[name])throw new Error('Pick a sound name of lowercase letters, digits and dashes that is not built in.');
      if(d===null){delete DEFS[name];return api}var c=cleanDef(d);if(!c)throw new Error('A sound needs {src: a URL or data: URI} or {synth: a list of steps}.');DEFS[name]=c;return api},
    // start loading an audio file ahead of the first play
    preload:function(src){return load(src).then(function(){})},
    // the steps a built-in sound is made of, to start a design from: [['t',hz,start,len,level,wave,endHz], ['n',hz,endHz,start,len,level,q]]
    steps:function(name){var d=DEFS[name];if(d&&d.synth)return JSON.parse(JSON.stringify(d.synth));var e=SND[name];return e?longSteps(e[1]):null},
    // check a custom sound definition: the cleaned copy, or null
    check:cleanDef,unlocked:function(){return unlocked},
    // resolves once the sound engine is loaded: at once here; with magic-glyphs/core it loads on demand
    ready:function(){return Promise.resolve()}};
  function unlockAudio(){unlocked=true}
  return {soundApi:soundApi,wantsSound:wantsSound,hook:hook,playFor:playFor,playSound:playSound,ensureAudio:ensureAudio,cleanDef:cleanDef,load:load,unlockAudio:unlockAudio};
});
