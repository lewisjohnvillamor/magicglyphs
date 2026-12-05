/*! Magic Glyphs runtime (core: the sound engine loads on demand from audio.js) — renders and animates icons from the canonical icon data. No dependencies. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MagicGlyphs=root.MagicGlyphs&&root.MagicGlyphs.register?root.MagicGlyphs:factory()})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  var REG={},uid=0;
  var STROKE='stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';
  // compact data (format mg-c1, written by tools/compact.js): each icon is [name, sound, layers, animations, sound settings?, other fields?]
  // with layers [id, kind, paths] (a path is its d string, or [d, rotate, fill]) and animations [layers, property, keys, stiffness, damping, origin?, from?]
  function unpack(d){return d.i.map(function(o){var ic={n:o[0],L:o[2].map(function(l){return{i:l[0],k:l[1],p:l[2].map(function(x){if(typeof x==='string')return{d:x};var q={d:x[0]};if(x[1])q.r=x[1];if(x[2])q.f=x[2];return q})}}),
    A:o[3].map(function(a){var r={l:a[0],p:a[1],k:a[2],st:a[3],d:a[4]};if(a[5])r.o=a[5];if(a.length>6)r.from=a[6];return r})};if(o[1])ic.s=o[1];if(o[4])ic.S=o[4];if(o[5])for(var k in o[5])ic[k]=o[5][k];return ic})}
  function register(data){if(data&&data.f==='mg-c1')data=unpack(data);(data.icons||(Array.isArray(data)?data:[data])).forEach(function(ic){REG[ic.n]=ic;var cu=ic.S&&ic.S.custom;if(cu&&typeof cu.src==='string'&&typeof window!=='undefined')setTimeout(function(){var d=cleanDef(cu);if(d&&d.src)load(d.src).catch(function(){})},0)}); // a set, a list, or one icon
    // elements already on the page were upgraded before their data arrived: draw them now
    if(typeof document!=='undefined')Array.prototype.forEach.call(document.querySelectorAll('magic-glyph'),function(e){if(e._render)e._render()});
    return api}
  function paint(style,kind,gid){
    var S='fill="none" stroke="currentColor"',BG='var(--mg-bg,transparent)'; // solid details are real holes (see draw); --mg-bg, when set, still paints inside them
    if(kind==='f')return 'fill="currentColor" stroke="none"';
    if(kind==='d')return style==='solid'?'fill="'+BG+'" stroke="none"':'fill="currentColor" stroke="none"';
    if(kind==='o')return S;
    if(kind==='i')return style==='solid'?'fill="none" stroke="'+BG+'"':S;
    if(style==='solid')return 'fill="currentColor" stroke="currentColor"';
    if(style==='duotone')return 'style="fill:var(--mg-secondary,currentColor);fill-opacity:var(--mg-secondary-opacity,.18)" stroke="currentColor"';
    if(style==='glass')return 'fill="url(#'+gid+')" stroke="currentColor" stroke-opacity=".6"';
    return S;
  }
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  // the icon's layers drawn in one style; knockout layers (wheels over a truck body) hide the lines drawn before them: everything so far goes into a mask
  // with a hole the shape of the knockout, so each layer is cut only by the knockouts above it. The hole copies carry data-l too, so they move with the real shapes.
  // bg: the page set --mg-bg, so solid details are painted in it (no masks, cheaper to animate); without it they are cut as real holes
  function draw(ic,style,gid,bg){
    var defs=style==='glass'?'<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--mg-secondary,currentColor)" stop-opacity=".8"/><stop offset="1" stop-color="var(--mg-secondary,currentColor)" stop-opacity=".12"/></linearGradient></defs>':'';
    var paths=function(l){return l.p.map(function(s){return '<path d="'+esc(s.d)+'"'+(s.f?' fill="'+esc(s.f)+'"':'')+(s.r?' transform="rotate('+s.r.map(Number).join(' ')+')"':'')+'/>'}).join('')};
    var layer=function(l){return '<g data-l="'+esc(l.i)+'" '+paint(style,l.k==='k'?'c':l.k,gid)+'>'+paths(l)+'</g>'};
    var body='',n=0;
    ic.L.forEach(function(l){
      // knockouts in every style but solid, and in solid the cut-out details (lens, keyhole, tick): a hole through what is drawn before them, so whatever is behind the icon shows through
      var hole=l.k==='k'&&style!=='solid'?'fill="#000" stroke="none"':style==='solid'&&!bg&&l.k==='d'?'fill="#000" stroke="none"':style==='solid'&&!bg&&l.k==='i'?'fill="none" stroke="#000"':null;
      if(hole&&body){var id=gid+'k'+(n++);
        defs+='<defs><mask id="'+id+'" maskUnits="userSpaceOnUse" x="-12" y="-12" width="48" height="48"><rect x="-12" y="-12" width="48" height="48" fill="#fff"/><g data-l="'+esc(l.i)+'" '+hole+'>'+paths(l)+'</g></mask></defs>';
        body='<g mask="url(#'+id+')">'+body+'</g>'}
      body+=layer(l)});
    return{defs:defs,body:body};
  }
  // fill: a value from 0 to 1 ("62%" works too) fills the icon with its solid look, from the bottom up (or from the left, top or right)
  function level(v){if(v===undefined||v===null||v==='')return null;var pc=typeof v==='string'&&/%\s*$/.test(v);v=parseFloat(v);if(!isFinite(v))return null;if(pc)v/=100;return Math.max(0,Math.min(1,v))}
  var FROM={bottom:1,top:1,left:1,right:1};
  // where the clip edge sits for a value, inside the icon's box b=[left, top, right, bottom] (padded for the stroke)
  function edge(rect,v,from,b){
    var x=-24,y=-24,w=72,h=72;
    if(from==='bottom'){y=v>=1?-24:b[3]-(b[3]-b[1])*v;h=48-y}
    else if(from==='top'){h=(v>=1?48:b[1]+(b[3]-b[1])*v)+24}
    else if(from==='left'){w=(v>=1?48:b[0]+(b[2]-b[0])*v)+24}
    else{x=v>=1?-24:b[2]-(b[2]-b[0])*v;w=48-x}
    if(v<=0){w=0;h=0}
    rect.setAttribute('x',x.toFixed(3));rect.setAttribute('y',y.toFixed(3));rect.setAttribute('width',Math.max(0,w).toFixed(3));rect.setAttribute('height',Math.max(0,h).toFixed(3));
  }
  var BOX=[1,1,23,23];
  // line weight: stroke is the thickness on the 24-unit grid (1.75 unless set), kept between 1 and 2.5 (heavier closes up fine details). With absolute, that number is the
  // thickness in pixels whatever the icon's size, so a 16px and a 48px icon carry the same line. A page can set --mg-stroke once; a stroke
  // given on the icon itself wins over it. The stroke-width attribute stays as the fallback for renderers that ignore CSS.
  function weight(v){if(v===undefined||v===null||v==='')return null;v=parseFloat(v);return isFinite(v)?Math.max(1,Math.min(2.5,v)):null}
  // an icon can carry its own weight (w, set in the icon maker); the page's --mg-stroke and the icon's stroke attribute still win over it
  function line(opt,size,ic){
    var own=weight(ic&&ic.w)||1.75,w=weight(opt.stroke),px=/^\d*\.?\d+(px)?$/.test(String(size))?parseFloat(size):0,abs=!!opt.absolute&&opt.absolute!=='false'&&px>0;
    var sit=opt.inline?';vertical-align:-0.25em':''; // an icon in a line of text sits on the baseline like a letter
    if(w===null)return 'stroke-width="'+own+'" style="stroke-width:'+(abs?'calc(var(--mg-stroke,'+own+')*'+(24/px).toFixed(4)+')':'var(--mg-stroke,'+own+')')+sit+'"';
    if(abs)w=Math.round(w*24/px*1000)/1000;
    return 'stroke-width="'+w+'" style="stroke-width:'+w+sit+'"';
  }
  var CAPS='stroke-linecap="round" stroke-linejoin="round"';
  // match-text: the line weight that sits well beside the text around an element, from its font weight (regular 1.5, medium 1.75, bold 2.25)
  function textWeight(el){
    var fw=400;try{fw=parseInt(getComputedStyle(el).fontWeight,10)||400}catch(e){}
    return fw<=300?1.25:fw<=400?1.5:fw<=500?1.75:fw<=600?2:fw<=700?2.25:2.5;
  }
  // trigger="parent": the button, link or label around the icon (or any ancestor marked data-glyph-group) plays it
  function group(el){var g=el&&el.parentElement&&el.parentElement.closest?el.parentElement.closest('[data-glyph-group],button,a,[role="button"],label,summary'):null;return g||(el&&el.parentElement)||null}
  // two-state icons: the old drawing spins out while the new one springs in. host already holds the new SVG; before is the markup it held.
  function swap(host,before){
    var now=host.querySelector('svg');if(!before||!now||typeof now.animate!=='function')return;
    if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    try{if(getComputedStyle(host).position==='static')host.style.position='relative'}catch(e){}
    var ghost=document.createElement('span');ghost.setAttribute('aria-hidden','true');ghost.setAttribute('data-mg-ghost','');
    ghost.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;display:inline-flex;pointer-events:none';ghost.innerHTML=before;
    var old=ghost.querySelector('svg');if(old)old.removeAttribute('aria-label');host.appendChild(ghost);
    var gone=ghost.animate([{opacity:1,transform:'scale(1) rotate(0deg)'},{opacity:0,transform:'scale(.5) rotate(-60deg)'}],{duration:170,easing:'ease-in',fill:'forwards'});
    var done=function(){if(ghost.parentNode)ghost.parentNode.removeChild(ghost)};gone.onfinish=done;gone.oncancel=done;
    now.animate([{opacity:0,transform:'scale(.5) rotate(60deg)'},{opacity:1,transform:'scale(1) rotate(0deg)'}],{duration:280,easing:'cubic-bezier(.34,1.56,.64,1)'});
  }
  // svg(name, {style, size, title, value, from, stroke, absolute}) -> SVG markup string (works on a server too)
  function svg(name,opt){
    var ic=REG[name];if(!ic)return '';
    opt=opt||{};var style=opt.style||'outline',size=/^\d*\.?\d+(px|em|rem|%)?$/.test(String(opt.size))?opt.size:24,gid='mg'+(++uid); // a size that is not a plain length falls back to 24, so it can never carry markup
    var base=draw(ic,style,gid,opt.bg),defs=base.defs,body=base.body,v=level(opt.value),title=opt.title;
    if(v!==null){var from=FROM[opt.from]?opt.from:'bottom',fid=gid+'f',full=draw(ic,'solid',fid,opt.bg),r={a:{},setAttribute:function(k,x){this.a[k]=x}};edge(r,v,from,BOX);
      defs+='<defs><clipPath id="'+fid+'v"><rect data-mg-fill data-v="'+v+'" data-from="'+from+'" x="'+r.a.x+'" y="'+r.a.y+'" width="'+r.a.width+'" height="'+r.a.height+'"/></clipPath></defs>'+full.defs;
      body='<g data-mg-base>'+body+'</g><g clip-path="url(#'+fid+'v)" style="color:var(--mg-fill,currentColor)">'+full.body+'</g>';
      // fill-outline: the icon's outline drawn again on top, so the border keeps the icon's colour over a fill of another colour, even when full
      if(opt.outline&&opt.outline!=='false'){var edgeD=draw(ic,'outline',gid+'o');defs+=edgeD.defs;body+='<g data-mg-edge>'+edgeD.body+'</g>'}
      if(title)title=title+', '+Math.round(v*100)+'%'}
    var a11y=title?'role="img" aria-label="'+esc(title)+'"':'aria-hidden="true"';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" '+line(opt,size,ic)+' '+CAPS+' '+a11y+' overflow="visible">'+defs+body+'</svg>';
  }
  // The spring engine. state(ic) returns {start(), step(dtSeconds) -> {id:{tx,ty,r,s,sx,sy}} | null when settled}
  function state(ic){
    var springs=[],el=0;
    return{start:function(){
        var old={};springs.forEach(function(s){old[s.id+s.p]=s});springs=[];el=0;
        ic.A.forEach(function(a){a.l.split(' ').forEach(function(id){var prev=old[id+a.p];
          springs.push({id:id,p:a.p,k:a.k,i:0,st:a.st,d:a.d,target:0,x:a.from!==undefined?a.from:(prev&&a.k[a.k.length-1][1]===0?prev.x:0),v:prev&&a.from===undefined?prev.v:0})})});
      },
      step:function(dt){
        dt=Math.min(.05,dt);el+=dt*1000;var busy=false,acc={};
        springs.forEach(function(s){
          while(s.i<s.k.length&&s.k[s.i][0]<=el){s.target=s.k[s.i][1];s.i++}
          for(var left=dt;left>1e-9;left-=1/240){var h=Math.min(left,1/240);s.v+=(-s.st*(s.x-s.target)-s.d*s.v)*h;s.x+=s.v*h}
          if(s.i<s.k.length||Math.abs(s.x-s.target)>.01||Math.abs(s.v)>.05)busy=true;
          (acc[s.id]=acc[s.id]||{tx:0,ty:0,r:0,s:0,sx:0,sy:0})[s.p]+=s.x;
        });
        if(!busy){springs=[];return null}
        return acc;
      }};
  }
  function origins(ic){var o={};ic.A.forEach(function(a){a.l.split(' ').forEach(function(id){var k=id+(a.p==='r'?'|r':'|s');if(a.o&&!o[k])o[k]=a.o})});return o}
  // one matrix for a part's move, turn (about o) and scale (about q): a single short value is quicker for browsers to read and apply than a list of steps
  function transform(v,o,q){var r=v.r*Math.PI/180,c=Math.cos(r),n=Math.sin(r),sx=1+v.s+v.sx,sy=1+v.s+v.sy,px=q[0]*(1-sx),py=q[1]*(1-sy);
    return 'matrix('+(c*sx).toFixed(5)+' '+(n*sx).toFixed(5)+' '+(-n*sy).toFixed(5)+' '+(c*sy).toFixed(5)+' '+(c*px-n*py+o[0]-c*o[0]+n*o[1]+v.tx).toFixed(3)+' '+(n*px+c*py+o[1]-n*o[0]-c*o[1]+v.ty).toFixed(3)+')'}
  // One animation loop for every icon on the page: each frame steps the icons that are moving, and it stops when none are.
  var RUN=[],loopId=0,lastT=0,VIS=null;
  function loop(now){var dt=(now-lastT)/1000;lastT=now;for(var i=RUN.length-1;i>=0;i--)if(!RUN[i].tick(dt))RUN.splice(i,1);loopId=RUN.length?requestAnimationFrame(loop):0}
  function run(m){if(typeof requestAnimationFrame!=='function')return;if(RUN.indexOf(m)<0)RUN.push(m);if(!loopId){lastT=performance.now();loopId=requestAnimationFrame(loop)}}
  // an icon scrolled out of view keeps its springs moving (so it lands in the right place) but skips drawing; it is watched only while it moves
  function seen(h){if(typeof IntersectionObserver==='undefined'||!h.nodeType)return true;if(!VIS)VIS=new IntersectionObserver(function(es){es.forEach(function(e){if(e.target._mgSeen!==undefined)e.target._mgSeen=e.isIntersecting})});
    if(h._mgSeen===undefined){h._mgSeen=true;VIS.observe(h)}return h._mgSeen}
  function unseen(h){if(VIS&&h._mgSeen!==undefined){VIS.unobserve(h);h._mgSeen=undefined}}
  function still(){return typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches}
  // attach(element, name) -> {play(), value()} : animates an SVG already produced by svg(). Nothing is worked out until the first play,
  // so a page of icons that never move costs only their markup.
  function attach(host,name){
    var ic=REG[name];if(!ic)return{play:function(){},value:function(){return null}};
    var layers=null,org,st;
    function setup(){layers={};org=origins(ic);st=state(ic);Array.prototype.forEach.call(host.querySelectorAll('g[data-l]'),function(g){var id=g.getAttribute('data-l');(layers[id]=layers[id]||[]).push(g)})}
    function clear(){for(var id in layers){layers[id].t=null;layers[id].forEach(function(g){g.removeAttribute('transform')})}}
    var mover={tick:function(dt){
      var acc=host.isConnected===false?null:st.step(dt);
      if(!acc){clear();unseen(host);return false}
      if(seen(host))for(var k in acc){var gs=layers[k];if(gs){var t=transform(acc[k],org[k+'|r']||org[k+'|s']||[12,12],org[k+'|s']||org[k+'|r']||[12,12]);if(gs.t!==t){gs.t=t;for(var i=0;i<gs.length;i++)gs[i].setAttribute('transform',t)}}}
      return true}};
    // the fill level eases to a new value; with reduced motion it jumps
    var clip=host.querySelector('rect[data-mg-fill]'),fv=clip?level(clip.getAttribute('data-v')):null,ft=fv,box=BOX,svgEl=host.querySelector('svg');
    if(clip){var bg=host.querySelector('g[data-mg-base]');try{var bb=bg&&bg.getBBox&&bg.getBBox();if(bb&&bb.width>0&&bb.height>0)box=[bb.x-1,bb.y-1,bb.x+bb.width+1,bb.y+bb.height+1]}catch(e){}
      edge(clip,fv,clip.getAttribute('data-from'),box)}
    var label=svgEl&&svgEl.getAttribute('aria-label');if(label&&clip)label=label.replace(/, \d+%$/,'');
    var filler={tick:function(dt){dt=Math.min(.05,dt);fv+=(ft-fv)*(1-Math.exp(-dt*12));if(Math.abs(ft-fv)<.002)fv=ft;edge(clip,fv,clip.getAttribute('data-from'),box);return fv!==ft}};
    return{play:function(){
      if(wantsSound(host)){hook();playFor(ic,host)}
      if(still())return;
      if(!layers)setup();st.start();run(mover);
    },value:function(v){
      if(!clip)return fv;if(v===undefined)return ft;v=level(v);if(v===null)return ft;ft=v;clip.setAttribute('data-v',String(v));
      if(label)svgEl.setAttribute('aria-label',label+', '+Math.round(v*100)+'%');
      if(still()||typeof requestAnimationFrame!=='function'){fv=v;edge(clip,fv,clip.getAttribute('data-from'),box);return v}
      run(filler);return v;
    }};
  }
  // ---- sound: the engine (audio.js) loads the first time a page uses sound. Until it arrives these stand in for it. ----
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
    defaults:function(o){var c={};for(var k in o||{})c[k]=o[k];return c},wav:function(){return null},names:function(){return []},groups:function(){return {}},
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
  var api={sound:soundApi,register:register,svg:svg,attach:attach,textWeight:textWeight,group:group,swap:swap,level:level,state:state,origins:origins,transform:transform,has:function(n){return !!REG[n]},names:function(){return Object.keys(REG)},icon:function(n){return REG[n]},
    // compact data (mg-c1) back to the usual {icons:[...]} form; anything else comes back as it is
    unpack:function(d){return d&&d.f==='mg-c1'?{icons:unpack(d)}:d}};
  api.__audio=installAudio;if(typeof self!=='undefined'&&self.MG_AUDIO)installAudio(self.MG_AUDIO);
  // --mg-bg set on the page root, read once for a batch of icons (one style read, not one per icon); set on a container instead, holes are used
  var bgMemo=null;
  function pageBg(){if(bgMemo===null){bgMemo='';try{bgMemo=getComputedStyle(document.documentElement).getPropertyValue('--mg-bg').trim()}catch(e){}setTimeout(function(){bgMemo=null},0)}return bgMemo}
  // <magic-glyph name="heart" variant="duotone" trigger="hover" size="32" label="Like"></magic-glyph>
  if(typeof customElements!=='undefined'&&typeof HTMLElement!=='undefined'&&!customElements.get('magic-glyph')){
    var El=function(){return Reflect.construct(HTMLElement,[],El)};
    El.prototype=Object.create(HTMLElement.prototype);El.prototype.constructor=El;Object.setPrototypeOf(El,HTMLElement);
    El.observedAttributes=['name','variant','size','label','value','fill-from','stroke','absolute-stroke','match-text','on','on-name','on-variant','fill-outline'];
    El.prototype.connectedCallback=function(){
      var me=this;this.style.display=this.style.display||'inline-flex';this._render();
      if(this.hasAttribute('sound'))hook();
      if(this._bound)return;this._bound=true;
      var go=function(){me.play()};
      this.addEventListener('mouseenter',function(){var t=me.getAttribute('trigger')||'hover';if(t==='hover')go()});
      this.addEventListener('focusin',function(){var t=me.getAttribute('trigger')||'hover';if(t==='hover')go()});
      this.addEventListener('click',function(){var t=me.getAttribute('trigger')||'hover';if(me.hasAttribute('toggle'))return;if(t==='click'||t==='hover')go()}); // a toggle plays its new state after the flip instead
      var t=this.getAttribute('trigger');
      if(t==='parent'){var g=group(this);if(g){g.addEventListener('mouseenter',function(){if(me.getAttribute('trigger')==='parent')go()});g.addEventListener('focusin',function(){if(me.getAttribute('trigger')==='parent')go()});g.addEventListener('click',function(e){if(me.getAttribute('trigger')==='parent'&&!me.contains(e.target))go()})}}
      // toggle: the icon is a two-state button. A click (or Enter, or Space) flips "on" and sends a change event.
      var flip=function(){if(!me.hasAttribute('toggle'))return;if(me.hasAttribute('on'))me.removeAttribute('on');else me.setAttribute('on','');
        var ev;try{ev=new CustomEvent('change',{bubbles:true,detail:{on:me.hasAttribute('on')}})}catch(e){ev=document.createEvent('CustomEvent');ev.initCustomEvent('change',true,false,{on:me.hasAttribute('on')})}me.dispatchEvent(ev)};
      this.addEventListener('click',flip);
      this.addEventListener('keydown',function(e){if(me.hasAttribute('toggle')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();flip()}});
      if(t==='load')setTimeout(go,0);
      if(t==='visible'&&typeof IntersectionObserver!=='undefined'){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){go();io.disconnect()}})});io.observe(this)}
    };
    // a new value eases the fill already drawn; adding or removing value, or anything else, draws the icon again
    El.prototype.attributeChangedCallback=function(a,was,now){if(!this.isConnected)return;
      if(a==='value'&&was!==null&&now!==null&&this._p&&this.querySelector('rect[data-mg-fill]')){this._p.value(now);return}
      if(a==='on'&&(was===null)!==(now===null)){var g=this.querySelector('[data-mg-ghost]');if(g)this.removeChild(g);var before=this.innerHTML;this._render();swap(this,before);
        if(this._p)this._p.play();return}
      this._render()};
    El.prototype._render=function(){
      var on=this.hasAttribute('on'),n=on&&REG[this.getAttribute('on-name')]?this.getAttribute('on-name'):this.getAttribute('name'),mt=this.hasAttribute('match-text');
      if(this.hasAttribute('toggle')){this.setAttribute('aria-pressed',on?'true':'false');if(!this.hasAttribute('role'))this.setAttribute('role','button');if(!this.hasAttribute('tabindex'))this.setAttribute('tabindex','0')}
      if(mt&&!this.style.verticalAlign)this.style.verticalAlign='-0.25em'; // sit on the text baseline like a letter
      // match-text: 1.25em tall and a line weight to suit the font weight around it; a size or stroke written on the icon still wins
      var sty=(on&&this.getAttribute('on-variant'))||this.getAttribute('variant')||'outline',bg='';
      // solid details: painted in --mg-bg when the page sets it (cheaper to animate), cut as real holes when it does not
      if(sty==='solid'||this.hasAttribute('value'))bg=this.style.getPropertyValue('--mg-bg').trim()||pageBg();
      this.innerHTML=svg(n,{style:sty,bg:bg,size:this.getAttribute('size')||(mt?'1.25em':24),title:this.getAttribute('label'),value:this.getAttribute('value'),from:this.getAttribute('fill-from'),outline:this.hasAttribute('fill-outline')&&this.getAttribute('fill-outline')!=='false',
        stroke:this.getAttribute('stroke')||(mt?textWeight(this):null),inline:mt,absolute:this.hasAttribute('absolute-stroke')&&this.getAttribute('absolute-stroke')!=='false'});
      // trigger="none": plain SVG, nothing set up for motion unless something calls play()
      this._n=n;this._p=this.getAttribute('trigger')==='none'&&!this.hasAttribute('value')?null:attach(this,n);
    };
    El.prototype.play=function(){if(!this._p&&this._n)this._p=attach(this,this._n);if(this._p)this._p.play()};
    // el.on = true does the same as the on attribute
    Object.defineProperty(El.prototype,'on',{get:function(){return this.hasAttribute('on')},set:function(v){if(v)this.setAttribute('on','');else this.removeAttribute('on')}});
    // el.value = 0.62 does the same as the value attribute
    Object.defineProperty(El.prototype,'value',{get:function(){var v=level(this.getAttribute('value'));return v===null?null:v},set:function(v){if(v===null||v===undefined)this.removeAttribute('value');else this.setAttribute('value',String(v))}});
    customElements.define('magic-glyph',El);
  }
    // <magic-glyphs-sound-toggle default="off"></magic-glyphs-sound-toggle>: a speaker button visitors use to turn icon sounds on or off
  if(typeof customElements!=='undefined'&&typeof HTMLElement!=='undefined'&&!customElements.get('magic-glyphs-sound-toggle')){
    var SPK='<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/>',ON=SPK+'<path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>',OFF=SPK+'<path d="M16 10l4 4M20 10l-4 4"/>';
    var T=function(){return Reflect.construct(HTMLElement,[],T)};T.prototype=Object.create(HTMLElement.prototype);T.prototype.constructor=T;Object.setPrototypeOf(T,HTMLElement);
    T.prototype.connectedCallback=function(){var me=this;if(this._b)return;this._b=true;
      var b=document.createElement('button');b.type='button';b.className='magic-glyphs-sound-toggle';b.style.cssText='display:inline-flex;align-items:center;gap:.4em;font:inherit;color:inherit;background:none;border:0;padding:.25em;cursor:pointer';
      this.appendChild(b);var size=parseFloat(this.getAttribute('size'))||20;
      var draw=function(on){b.setAttribute('aria-pressed',on?'true':'false');b.setAttribute('aria-label',on?(me.getAttribute('label-on')||'Sound on'):(me.getAttribute('label-off')||'Sound off'));
        b.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" '+STROKE+' aria-hidden="true">'+(on?ON:OFF)+'</svg>'+(me.hasAttribute('show-label')?'<span>'+esc(on?(me.getAttribute('label-on')||'Sound on'):(me.getAttribute('label-off')||'Sound off'))+'</span>':'')};
      b.addEventListener('click',function(){unlockAudio();ensureAudio();var on=soundApi.toggle();if(on)playSound('tap',b)});
      document.addEventListener('magic-glyphs-sound',function(e){draw(e.detail.on)});
      draw(soundApi.remember(this.getAttribute('default')==='on'||this.hasAttribute('default-on')))};
    customElements.define('magic-glyphs-sound-toggle',T)}
  return api;
});
