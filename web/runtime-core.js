/*! Magic Glyphs runtime (core: the sound engine loads on demand from audio.js) — renders and animates icons from the canonical icon data. No dependencies. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MagicGlyphs=root.MagicGlyphs&&root.MagicGlyphs.register?root.MagicGlyphs:factory()})(typeof self!=='undefined'?self:this,function(){
  'use strict';
  var REG={},uid=0,LATE=[]; // LATE: elements on the page whose icon has not been registered yet; register() draws them
  var STROKE='stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  // compact data (format mg-c1, written by tools/compact.js): each icon is [name, sound, layers, animations, sound settings?, other fields?]
  // with layers [id, kind, paths] (a path is its d string, or [d, rotate, fill]) and animations [layers, property, keys, stiffness, damping, origin?, from?]
  function unpack(d){return d.i.map(function(o){var ic={n:o[0],L:o[2].map(function(l){var z={i:l[0],k:l[1],p:l[2].map(function(x){if(typeof x==='string')return{d:x};var q={d:x[0]};if(x[1])q.r=x[1];if(x[2])q.f=x[2];return q})};if(l[3])z.b=l[3];return z}),
    A:o[3].map(function(a){var r={l:a[0],p:a[1],k:a[2],st:a[3],d:a[4]};if(a[5])r.o=a[5];if(a.length>6)r.from=a[6];return r})};if(o[1])ic.s=o[1];if(o[4])ic.S=o[4];if(o[5])for(var k in o[5])ic[k]=o[5][k];return ic})}
  function register(data){if(data&&data.f==='mg-c1')data=unpack(data);(data.icons||(Array.isArray(data)?data:[data])).forEach(function(ic){REG[ic.n]=ic;var cu=ic.S&&ic.S.custom;if(cu&&typeof cu.src==='string'&&typeof window!=='undefined')setTimeout(function(){var d=cleanDef(cu);if(d&&d.src)load(d.src).catch(function(){})},0)});var w=LATE;LATE=[];w.forEach(function(e){if(e.isConnected&&REG[e.getAttribute('name')])e._render();else if(e.isConnected)LATE.push(e)}); // a set, a list, or one icon
    // elements already on the page were upgraded before their data arrived: draw them now
    if(typeof document!=='undefined')Array.prototype.forEach.call(document.querySelectorAll('magic-glyph'),function(e){if(e._render)e._render()});
    return api}
  var PAL=['color-mix(in srgb,currentColor 30%,#fff)','#ffd60a','#ff375f','#0a84ff'];
  function paint(style,kind,gid,i){
    var S='fill="none" stroke="currentColor"',BG='var(--mg-bg,transparent)'; // solid details are real holes (see draw); --mg-bg, when set, still paints inside them
    // gradient: lines and a light fill run from the icon colour to --mg-secondary (violet unless set)
    if(style==='gradient'){var u='url(#'+gid+'g)';return kind==='f'||kind==='d'?'fill="'+u+'" stroke="none"':kind==='c'?'fill="'+u+'" fill-opacity=".16" stroke="'+u+'"':'fill="none" stroke="'+u+'"'}
    // dashed: every line dashed; multicolor: each closed shape filled from --mg-c1..--mg-c4 in turn (a tint of the icon colour, yellow, pink, blue), outlined in the icon colour
    if(style==='dashed'&&kind!=='f'&&kind!=='d')return S+' stroke-dasharray="2.4 2.1"';
    if(style==='multicolor'&&kind==='c')return 'style="fill:var(--mg-c'+(i%4+1)+','+PAL[i%4]+')" stroke="currentColor"';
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
    // a shape whose outline has gaps (a corner cut away for a symbol, a space beside a slash) carries b: the closed shape its filled looks use
    var nc=0,layer=function(l){var k=l.k==='k'?'c':l.k;return '<g data-l="'+esc(l.i)+'" '+paint(style,k,gid,k==='c'?nc++:0)+'>'+(l.b&&k==='c'?'<path d="'+esc(l.b)+'"'+(style==='solid'?'':' stroke="none"')+'/>'+paths(l).replace(/<path /g,'<path fill="none" '):paths(l))+'</g>'};
    if(style==='gradient')defs+='<defs><linearGradient id="'+gid+'g" gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="22" y2="22"><stop offset="0" style="stop-color:currentColor"/><stop offset="1" style="stop-color:var(--mg-secondary,#bf5af2)"/></linearGradient></defs>';
    var body='',n=0;
    ic.L.forEach(function(l){
      // knockouts in every style but solid, and in solid the cut-out details (lens, keyhole, tick): a hole through what is drawn before them, so whatever is behind the icon shows through
      var hole=l.k==='h'?'fill="#000" stroke="none"':l.k==='k'&&style!=='solid'?'fill="#000" stroke="none"':style==='solid'&&!bg&&l.k==='d'?'fill="#000" stroke="none"':style==='solid'&&!bg&&l.k==='i'?'fill="none" stroke="#000"':null;
      if(hole&&body){var id=gid+'k'+(n++);
        defs+='<defs><mask id="'+id+'" maskUnits="userSpaceOnUse" x="-12" y="-12" width="48" height="48"><rect x="-12" y="-12" width="48" height="48" fill="#fff"/><g data-l="'+esc(l.i)+'" '+hole+'>'+paths(l)+'</g></mask></defs>';
        body='<g mask="url(#'+id+')">'+body+'</g>'}
      if(l.k!=='h')body+=layer(l)});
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
  // line weight: stroke is the thickness on the 24-unit grid (2 unless set), kept between 1 and 2.5 (heavier closes up fine details). With absolute, that number is the
  // thickness in pixels whatever the icon's size, so a 16px and a 48px icon carry the same line. A page can set --mg-stroke once; a stroke
  // given on the icon itself wins over it. The stroke-width attribute stays as the fallback for renderers that ignore CSS.
  function weight(v){if(v===undefined||v===null||v==='')return null;v=parseFloat(v);return isFinite(v)?Math.max(1,Math.min(2.5,v)):null}
  // an icon can carry its own weight (w, set in the icon maker); the page's --mg-stroke and the icon's stroke attribute still win over it
  function line(opt,size,ic){
    var own=weight(ic&&ic.w)||2,w=weight(opt.stroke),px=/^\d*\.?\d+(px)?$/.test(String(size))?parseFloat(size):0,abs=!!opt.absolute&&opt.absolute!=='false'&&px>0;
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
  // Styles made of more than one drawing of the icon. Every copy keeps its data-l, so all copies move together.
  // tile: the icon on a rounded square (--mg-tile, --mg-tile-opacity). offset: a fill set off from the outline, like a print
  // slightly out of register (--mg-secondary, --mg-secondary-opacity). neon: a glow under the line, with a thin white highlight. sticker: a thick white edge
  // (--mg-sticker) and a soft shadow. sketch: two wobbly pen lines. 3d: the icon stands out from the page. clay: soft and rounded, lit from the top left.
  // glitch: red and cyan copies split off. halftone, hatched: a dotted or lined fill. inline: a double line with a gap. metallic: polished bands
  // of the icon colour. holographic: a rainbow that stays put while the shape moves through it. blueprint: white lines on a blue tile with a grid
  // (--mg-blueprint). badge: tile, round. paper: two paper layers with shadows. pixel: snapped to a 20-dot grid. isometric: lying on the page,
  // seen from above at an angle. emboss: raised out of the page. chalk: a grainy line. stamp: a slightly turned rubber stamp with worn ink.
  var LAY={tile:1,offset:1,neon:1,sticker:1,sketch:1,'3d':1,clay:1,glitch:1,halftone:1,hatched:1,inline:1,metallic:1,holographic:1,blueprint:1,badge:1,paper:1,pixel:1,isometric:1,emboss:1,chalk:1,stamp:1};
  function layered(ic,style,gid,opt){
    if(!LAY[style])return null;
    var defs='',body='',f=gid+'x',U='filterUnits="userSpaceOnUse" x="-12" y="-12" width="48" height="48"';
    var D=function(st,id,flat){var r=draw(ic,st,gid+id,flat||opt.bg);defs+=r.defs;return r.body};
    var lines=function(id){var o=ic.L.filter(function(l){return l.k!=='d'&&l.k!=='f'});var r=draw({L:o},'outline',gid+id,opt.bg);defs+=r.defs;return r.body};
    var w=weight(opt.stroke)||weight(ic.w)||2,SW=function(k){return 'stroke-width:'+(opt.stroke?(w*k).toFixed(3):'calc(var(--mg-stroke,'+w+')*'+k+')')};
    var inner=function(st,id){return '<g transform="translate(4.5 4.5) scale(.625)" style="'+SW(1.5)+'">'+D(st,id)+'</g>'};
    var paintAll=function(b,v){return b.split('fill="currentColor" stroke="currentColor"').join(v)};
    var noise=function(id,fq,oct,seed,k,b){return '<filter id="'+id+'" '+U+'><feTurbulence type="fractalNoise" baseFrequency="'+fq+'" numOctaves="'+oct+'" seed="'+seed+'" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 '+k+' 0 0 0 '+b+'" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>'};
    if(style==='tile')body='<rect width="24" height="24" rx="6.5" stroke="none" style="fill:var(--mg-tile,currentColor);fill-opacity:var(--mg-tile-opacity,.14)"/>'+inner('outline','t');
    else if(style==='badge')body='<circle cx="12" cy="12" r="12" stroke="none" style="fill:var(--mg-tile,currentColor);fill-opacity:var(--mg-tile-opacity,.14)"/>'+inner('outline','t');
    else if(style==='blueprint'){defs+='<defs><pattern id="'+f+'p" patternUnits="userSpaceOnUse" width="3" height="3"><path d="M3 0H0V3" fill="none" stroke="#fff" stroke-width=".12" stroke-opacity=".35"/></pattern></defs>';
      body='<rect width="24" height="24" rx="5" stroke="none" style="fill:var(--mg-blueprint,#1f4fd1)"/><rect width="24" height="24" rx="5" stroke="none" fill="url(#'+f+'p)"/><g style="color:#fff">'+inner('outline','t')+'</g>'}
    else if(style==='glitch')body='<g transform="translate(-.8 0)" style="color:#00d5ff" opacity=".85">'+D('outline','c')+'</g><g transform="translate(.8 .2)" style="color:#ff2d6f" opacity=".85">'+D('outline','r')+'</g>'+D('outline','o');
    else if(style==='halftone'||style==='hatched'){defs+='<defs><pattern id="'+f+'p" patternUnits="userSpaceOnUse" '+(style==='halftone'?'width="1.5" height="1.5"><circle cx=".75" cy=".75" r=".34" fill="currentColor"/>':'width="1.4" height="1.4" patternTransform="rotate(45)"><path d="M0 0V1.4" stroke="currentColor" stroke-width=".36"/>')+'</pattern></defs>';
      body=D('duotone','s').split('style="fill:var(--mg-secondary,currentColor);fill-opacity:var(--mg-secondary-opacity,.18)"').join('fill="url(#'+f+'p)"')}
    else if(style==='inline'){var mk=lines('m');defs+='<defs><mask id="'+f+'m" maskUnits="userSpaceOnUse" x="-12" y="-12" width="48" height="48"><rect x="-12" y="-12" width="48" height="48" fill="#fff"/><g style="color:#000;stroke-width:.55">'+mk+'</g></mask></defs>';
      body='<g mask="url(#'+f+'m)" style="'+SW(2)+'">'+D('outline','o')+'</g>'}
    else if(style==='metallic'){defs+='<defs><linearGradient id="'+f+'g" gradientUnits="userSpaceOnUse" x1="4" y1="2" x2="20" y2="22"><stop offset="0" style="stop-color:color-mix(in srgb,currentColor 35%,#fff)"/><stop offset=".42" style="stop-color:currentColor"/><stop offset=".5" style="stop-color:color-mix(in srgb,currentColor 55%,#000)"/><stop offset=".58" style="stop-color:color-mix(in srgb,currentColor 45%,#fff)"/><stop offset="1" style="stop-color:color-mix(in srgb,currentColor 75%,#000)"/></linearGradient></defs>';
      body=paintAll(D('solid','s'),'fill="url(#'+f+'g)" stroke="url(#'+f+'g)"')}
    else if(style==='holographic'){var hm=D('solid','m');defs+='<defs><linearGradient id="'+f+'g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="24" y2="24"><stop offset="0" stop-color="#ff7ad9"/><stop offset=".3" stop-color="#8ec5ff"/><stop offset=".55" stop-color="#9dffd1"/><stop offset=".8" stop-color="#fff59d"/><stop offset="1" stop-color="#d0a3ff"/></linearGradient><mask id="'+f+'m" maskUnits="userSpaceOnUse" x="-12" y="-12" width="48" height="48"><g style="color:#fff">'+hm+'</g></mask></defs>';
      body='<rect x="-6" y="-6" width="36" height="36" fill="url(#'+f+'g)" stroke="none" mask="url(#'+f+'m)"/><g opacity=".78">'+D('outline','o')+'</g>'}
    else if(style==='paper'){defs+='<defs><filter id="'+f+'" '+U+'><feDropShadow dx="0" dy=".45" stdDeviation=".3" flood-opacity=".35"/></filter></defs>';
      body='<g transform="translate(0 .5)" filter="url(#'+f+')" stroke-linejoin="round" style="color:color-mix(in srgb,currentColor 30%,#fff);'+SW(2.6)+'">'+D('solid','b',1)+'</g><g filter="url(#'+f+')">'+D('solid','f')+'</g>'}
    else if(style==='pixel'){defs+='<defs><filter id="'+f+'" '+U+' primitiveUnits="userSpaceOnUse"><feFlood x=".35" y=".35" width=".5" height=".5"/><feComposite width="1.2" height="1.2"/><feTile result="t"/><feComposite in="SourceGraphic" in2="t" operator="in"/><feMorphology operator="dilate" radius=".6"/></filter></defs>';
      body='<g filter="url(#'+f+')" style="'+SW(1.25)+'">'+D('solid','p').split('stroke="var(--mg-bg,transparent)"').join('stroke="var(--mg-bg,transparent)" stroke-width="3.1"')+'</g>';defs=defs.split('fill="none" stroke="#000"').join('fill="none" stroke="#000" stroke-width="3.1"')}
    else if(style==='isometric'){var iso='translate(12 10.6) scale(1 .7) rotate(-45) scale(.9) translate(-12 -12)',side='';
      for(var j=4;j>0;j--)side+='<g transform="translate(0 '+(j*.35).toFixed(2)+')"><g transform="'+iso+'">'+D('solid','e'+j,1)+'</g></g>';
      body='<g style="color:color-mix(in srgb,currentColor 55%,#000)">'+side+'</g>';var pl=draw({L:ic.L.filter(function(l){return l.k==='c'||l.k==='k'})},'solid',gid+'pl',1);defs+=pl.defs; // a light plate under the top, seen only through its cut-outs
      body+='<g transform="'+iso+'" style="color:color-mix(in srgb,currentColor 18%,#fff);'+SW(.8)+'">'+pl.body+'</g><g transform="'+iso+'">'+D('solid','f')+'</g>'}
    else if(style==='emboss'){defs+='<defs><filter id="'+f+'" '+U+'><feGaussianBlur stdDeviation=".35"/></filter></defs>';
      body='<g transform="translate(.5 .55)" filter="url(#'+f+')" style="color:#000" opacity=".28">'+D('solid','d',1)+'</g><g transform="translate(-.4 -.45)" style="color:#fff" opacity=".75">'+D('solid','h',1)+'</g>'+D('solid','f')}
    else if(style==='chalk'){defs+='<defs>'+noise(f,'.95',2,4,7,-1.6)+'</defs>';body='<g filter="url(#'+f+')" style="'+SW(1.2)+'">'+D('outline','o')+'</g>'}
    else if(style==='stamp'){defs+='<defs>'+noise(f,'.28',3,7,9,-2.1)+'</defs>';body='<g transform="rotate(-7 12 12)" filter="url(#'+f+')" style="'+SW(1.3)+'">'+D('duotone','o')+'</g>'}
    else if(style==='offset')body='<g transform="translate(1.1 1.1)" style="color:var(--mg-secondary,currentColor);opacity:var(--mg-secondary-opacity,.35)">'+D('solid','s',1)+'</g>'+D('outline','o');
    else if(style==='neon'){defs+='<defs><filter id="'+f+'" '+U+'><feGaussianBlur stdDeviation="1.2"/></filter></defs>';
      body='<g filter="url(#'+f+')">'+D('outline','g')+'</g>'+D('outline','n')+'<g style="color:#fff;stroke-width:.55" opacity=".75">'+lines('h')+'</g>'}
    else if(style==='sticker'){defs+='<defs><filter id="'+f+'" '+U+'><feDropShadow dx="0" dy=".7" stdDeviation=".7" flood-opacity=".3"/></filter></defs>';
      body='<g filter="url(#'+f+')" stroke-linejoin="round" style="color:var(--mg-sticker,#fff);stroke-width:4.2">'+D('solid','w',1)+'</g>'+D('duotone','f')}
    else if(style==='sketch'){defs+='<defs><filter id="'+f+'a" '+U+'><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="'+f+'b" '+U+'><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="1.3" xChannelSelector="G" yChannelSelector="R"/></filter></defs>';
      body='<g filter="url(#'+f+'b)" opacity=".45">'+D('outline','b')+'</g><g filter="url(#'+f+'a)">'+D('outline','a')+'</g>'}
    else if(style==='3d'){var side='';for(var i=4;i>0;i--)side+='<g transform="translate('+(i*.32).toFixed(2)+' '+(i*.38).toFixed(2)+')">'+D('solid','e'+i,1)+'</g>';
      body='<g style="color:color-mix(in srgb,currentColor 55%,#000)">'+side+'</g>'+D('solid','f')}
    else{defs+='<defs><radialGradient id="'+f+'r" gradientUnits="userSpaceOnUse" cx="8" cy="7" r="18"><stop offset="0" style="stop-color:color-mix(in srgb,currentColor 40%,#fff)"/><stop offset=".55" style="stop-color:currentColor"/><stop offset="1" style="stop-color:color-mix(in srgb,currentColor 70%,#000)"/></radialGradient><filter id="'+f+'" '+U+'><feDropShadow dx="0" dy="1" stdDeviation="1" flood-opacity=".3"/></filter></defs>';
      body='<g filter="url(#'+f+')" stroke-linejoin="round">'+D('solid','c').split('fill="currentColor" stroke="currentColor"').join('fill="url(#'+f+'r)" stroke="url(#'+f+'r)"')+'</g>'}
    return{defs:defs,body:body};
  }
  // Live states: state="waiting | working | done | failed" on any icon. The icon stays itself and shows how the job is going: waiting is dashed and breathes,
  // working runs a light along the icon's own lines, done draws a tick, failed draws a cross and shakes. SLOT says where the mark goes in icons that have room for it
  // inside: "layers to clear|x,y,scale". Every other icon gets it in a space cut out of its bottom right corner.
  var PHASE={waiting:'waiting',queued:'waiting',pending:'waiting',working:'working',running:'working',loading:'working',done:'done',success:'done',complete:'done',failed:'failed',error:'failed'};
  var SLOT={terminal:'p cur|12,12,1.2','file-text':'g|11.4,14.9,.95','file-code':'g|11.4,14.9,.95',folder:'|12,13.2,1.05',chat:'d1 d2 d3|12,10.4,1.15',cloud:'|12,12.8,1.1','cloud-upload':'g0 g1 g2|12,12.8,1.1','cloud-download':'g0 g1 g2|12,12.8,1.1',calendar:'n1 n2 n3|12,15.7,1.05',robot:'e0 e1 e2|12,13.7,1.2',bot:'e|12,13.7,1.2','ai-agent':'eyes|12,13.5,1.05',search:'|10.4,10.4,1.15',camera:'lens|12,13.2,1.2',shield:'t|12,12,1.2',lock:'key|12,16.4,.95',clock:'hr min|12,12,1.4',clipboard:'t|12,13.5,1.2',phone:'btn|12,12,1.15',tablet:'b|12,12,1.4',monitor:'|12,10.3,1.3',laptop:'|12,9.8,1.15',video:'|8.7,12,1.15',receipt:'n0 n1 n2|12,11.2,1.2',archive:'l|12,14.7,1.05',battery:'b1 b2 b3|10.7,12,1.05','hard-drive':'n1 n2|12,8.7,.95','code-window':'code|12,14.2,1.05',table:'l1 l2|12,14.7,1.1',layout:'l1|12,14.7,1.1',eye:'pupil|12,12,1.1',circle:'|12,12,1.5',square:'|12,12,1.5',hexagon:'|12,12,1.4',heart:'|12,11.3,1.15',bell:'|12,11,1',inbox:'|12,8.8,.9',wallet:'d|12,12.7,1.1',play:'|11.5,12,1','coding-agent':'c d|12,14,1.25','cloud-agent':'e s|12,14,1.1','storage-bucket':'d|12,15.3,1.05',scratchpad:'s|12,13.8,1.2','prompt-library':'p u|12,9.5,1.15'};
  var MARK={waiting:'M-3.2 0h.01M0 0h.01M3.2 0h.01',done:'M-2.7.2L-.8 2.1L2.8-2',failed:'M-2.1-2.1L2.1 2.1M2.1-2.1L-2.1 2.1'};
  function at(d,x,y,k){var n=0;return d.replace(/([MLh])([^MLh]*)/g,function(_,c,a){var v=a.match(/-?\d*\.?\d+/g).map(Number);return c==='h'?'h'+v[0]:c+(+(x+v[0]*k).toFixed(2))+' '+(+(y+v[1]*k).toFixed(2))})}
  function runIcon(ic,run){
    if(run==='working')return ic;var S=SLOT[ic.n],L=ic.L,x=18.5,y=18.5,k=1.05,inside=!!S;
    if(S){S=S.split('|');var hide=S[0].split(' '),q=S[1].split(',').map(Number);x=q[0];y=q[1];k=q[2];L=L.filter(function(l){return hide.indexOf(l.i)<0})}
    else L=L.concat([{i:'run-cut',k:'h',p:[{d:'M12.6 18.5a5.9 5.9 0 1 0 11.8 0a5.9 5.9 0 1 0-11.8 0z'}]}]);
    var o={};for(var z in ic)o[z]=ic[z];o.L=L.concat([{i:'run-'+run,k:inside?'i':'o',p:[{d:at(MARK[run],x,y,k)}]}]);return o;
  }
  // the light that runs along the lines, laid over the icon in the same place its style draws them
  var IN='translate(4.5 4.5) scale(.625)',FIT={tile:IN,badge:IN,blueprint:IN,stamp:'rotate(-7 12 12)',isometric:'translate(12 10.6) scale(1 .7) rotate(-45) scale(.9) translate(-12 -12)'};
  function flow(ic,style){
    var g=ic.L.filter(function(l){return l.k!=='f'&&l.k!=='d'}).map(function(l){return '<g data-l="'+esc(l.i)+'">'+l.p.map(function(p){return '<path d="'+esc(p.d)+'" pathLength="100" stroke-dasharray="26 74"'+(p.r?' transform="rotate('+p.r.map(Number).join(' ')+')"':'')+' data-run-flow=""/>'}).join('')+'</g>'}).join('');
    return g&&'<g fill="none" stroke="currentColor"'+(FIT[style]?' transform="'+FIT[style]+'"':'')+(style==='blueprint'?' style="color:#fff"':style==='solid'?' style="stroke:var(--mg-flow,currentColor)"':'')+'>'+g+'</g>';
  }
  // live(host, state): moves an icon drawn with that state. Returns a function that stops it. Reduced motion keeps the drawing for each state, without movement.
  function live(host,run,name){
    run=PHASE[run];if(host._run){host._run();host._run=null}if(!run||!host.querySelector)return function(){};
    var svgEl=host.querySelector('svg'),timer=0,calm=still(),snd=function(n,x){if(wantsSound(host)){hook();playSound(n,host,x)}},all=function(q,k,o,gap){Array.prototype.forEach.call(host.querySelectorAll(q),function(e,i){if(typeof e.animate==='function'){if(gap)o=Object.assign({},o,{delay:i*gap});e.animate(k,o)}})};
    if(!svgEl)return function(){};
    if(run==='working'){host.setAttribute('aria-busy','true');
      if(!calm){all('[data-run-flow]',[{strokeDashoffset:100},{strokeDashoffset:0}],{duration:1300,iterations:Infinity});if(!host.querySelector('[data-run-flow]'))all('[data-run-base]',[{opacity:1},{opacity:.35},{opacity:1}],{duration:1300,iterations:Infinity})}
      // the icon works too: its own motion again and again, with a quiet tick that stops by itself after ten
      var p=attach(host,name),n=0,beat=function(){if(host.isConnected===false){clearInterval(timer);return}if(typeof document!=='undefined'&&document.hidden)return;if(!calm)p.play(true);if(n++<10)snd('tick2',{volume:.35,move:0})};beat();timer=setInterval(beat,1600)}
    else{host.removeAttribute('aria-busy');
      if(run==='waiting'){if(!calm)all('g[data-run-body]',[{opacity:1},{opacity:.45},{opacity:1}],{duration:2000,iterations:Infinity,easing:'ease-in-out'});snd('pop',{volume:.5,move:0})}
      if(run==='done'){if(!calm){all('g[data-l="run-done"] path',[{strokeDasharray:'0 60',opacity:0},{strokeDasharray:'0 60',opacity:1,offset:.05},{strokeDasharray:'60 0',opacity:1}],{duration:520,easing:'cubic-bezier(.3,.7,.3,1)'});svgEl.animate&&svgEl.animate([{transform:'scale(.9)'},{transform:'scale(1.09)',offset:.45},{transform:'scale(1)'}],{duration:420,easing:'ease-out'})}snd('success',{volume:.9,move:0})}
      if(run==='failed'){if(!calm&&svgEl.animate){svgEl.animate([0,-7,6,-4,3,-1,0].map(function(x){return{transform:'translateX('+x+'%)'}}),{duration:460,easing:'ease-out'});all('g[data-l="run-failed"] path',[{opacity:0},{opacity:1}],{duration:140})}snd('cancel',{volume:.9,move:0})}}
    return host._run=function(){clearInterval(timer);host.removeAttribute('aria-busy')};
  }
  // svg(name, {style, size, title, value, from, stroke, absolute}) -> SVG markup string (works on a server too)
  function svg(name,opt){
    var ic=REG[name];if(!ic)return '';
    opt=opt||{};var run=PHASE[opt.state],ic0=ic;if(run)ic=runIcon(ic,run);var style=opt.style||'outline',size=/^\d*\.?\d+(px|em|rem|%)?$/.test(String(opt.size))?opt.size:24,gid='mg'+(++uid); // a size that is not a plain length falls back to 24, so it can never carry markup
    var base=layered(ic,style,gid,opt)||draw(ic,run==='waiting'&&style==='outline'?'dashed':style,gid,opt.bg),defs=base.defs,body=base.body,v=level(opt.value),title=opt.title;
    if(v!==null){var from=FROM[opt.from]?opt.from:'bottom',fid=gid+'f',full=draw(ic,'solid',fid,opt.bg),r={a:{},setAttribute:function(k,x){this.a[k]=x}};edge(r,v,from,BOX);
      defs+='<defs><clipPath id="'+fid+'v"><rect data-mg-fill data-v="'+v+'" data-from="'+from+'" x="'+r.a.x+'" y="'+r.a.y+'" width="'+r.a.width+'" height="'+r.a.height+'"/></clipPath></defs>'+full.defs;
      body='<g data-mg-base>'+body+'</g><g clip-path="url(#'+fid+'v)" style="color:var(--mg-fill,currentColor)">'+full.body+'</g>';
      // fill-outline: the icon's outline drawn again on top, so the border keeps the icon's colour over a fill of another colour, even when full
      if(opt.outline&&opt.outline!=='false'){var edgeD=draw(ic,'outline',gid+'o');defs+=edgeD.defs;body+='<g data-mg-edge>'+edgeD.body+'</g>'}
      if(title)title=title+', '+Math.round(v*100)+'%'}
    if(run){body=run==='working'?'<g data-run-base="" opacity=".3">'+body+'</g>'+flow(ic0,style):'<g data-run-body="">'+body+'</g>';if(title)title=title+', '+run}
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
      if(!acc){clear();unseen(host);if(host._end)host._end();return false}
      if(seen(host))for(var k in acc){var gs=layers[k];if(gs){var t=transform(acc[k],org[k+'|r']||org[k+'|s']||[12,12],org[k+'|s']||org[k+'|r']||[12,12]);if(gs.t!==t){gs.t=t;for(var i=0;i<gs.length;i++)gs[i].setAttribute('transform',t)}}}
      return true}};
    // the fill level eases to a new value; with reduced motion it jumps
    var clip=host.querySelector('rect[data-mg-fill]'),fv=clip?level(clip.getAttribute('data-v')):null,ft=fv,box=BOX,svgEl=host.querySelector('svg');
    if(clip){var bg=host.querySelector('g[data-mg-base]');try{var bb=bg&&bg.getBBox&&bg.getBBox();if(bb&&bb.width>0&&bb.height>0)box=[bb.x-1,bb.y-1,bb.x+bb.width+1,bb.y+bb.height+1]}catch(e){}
      edge(clip,fv,clip.getAttribute('data-from'),box)}
    var label=svgEl&&svgEl.getAttribute('aria-label');if(label&&clip)label=label.replace(/, \d+%$/,'');
    var filler={tick:function(dt){dt=Math.min(.05,dt);fv+=(ft-fv)*(1-Math.exp(-dt*12));if(Math.abs(ft-fv)<.002)fv=ft;edge(clip,fv,clip.getAttribute('data-from'),box);return fv!==ft}};
    return{play:function(quiet){
      if(!quiet&&wantsSound(host)){hook();playFor(ic,host)}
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
  var api={sound:soundApi,register:register,svg:svg,attach:attach,textWeight:textWeight,group:group,swap:swap,level:level,live:live,states:PHASE,state:state,origins:origins,transform:transform,has:function(n){return !!REG[n]},names:function(){return Object.keys(REG)},icon:function(n){return REG[n]},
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
    El.observedAttributes=['name','variant','size','label','value','fill-from','stroke','absolute-stroke','match-text','on','on-name','on-variant','fill-outline','state','states','loop','hold','held','hide'];
    // Programmable icons.
    //   states="idle:upload, loading:loader, done:circle-check@solid" state="loading"   one element, a named icon (and style) per state
    //   loop            keeps playing until the attribute goes; loop="loading" loops only while in that state
    //   hold="800"      press and hold fills the icon; a "hold" event fires when it is full, "holdcancel" if released early
    //   events          motionend, statechange, hold, holdcancel (all bubble)
    var statesOf=function(el){var m={},t=el.getAttribute('states');if(t)t.split(',').forEach(function(p){var i=p.indexOf(':');if(i>0){var v=p.slice(i+1).trim().split('@');m[p.slice(0,i).trim()]={n:v[0].trim(),v:v[1]&&v[1].trim()}}});return m};
    var fire=function(el,type,detail){var ev;try{ev=new CustomEvent(type,{bubbles:true,detail:detail})}catch(e){ev=document.createEvent('CustomEvent');ev.initCustomEvent(type,true,false,detail)}el.dispatchEvent(ev)};
    var loops=function(el){var l=el.getAttribute('loop');return l!==null&&l!=='false'&&(l===''||l.split(/[\s,]+/).indexOf(el.getAttribute('state')||'')>=0)};
    El.prototype._end=function(){fire(this,'motionend',{name:this._n})};
    // Enter and exit. enter="fade|pop|rise|drop|spin" plays when the icon appears; exit="..." when it goes.
    // The hide attribute (or el.hide() / el.show()) takes the icon away and brings it back, keeping its place in the layout.
    // enter-ms / exit-ms set the time (220 ms by default). Events: enterend, exitend. Reduced motion gets a plain fade.
    var FX={fade:[{opacity:0},{opacity:1}],pop:[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)'}],rise:[{opacity:0,transform:'translateY(35%)'},{opacity:1,transform:'none'}],
      drop:[{opacity:0,transform:'translateY(-35%)'},{opacity:1,transform:'none'}],spin:[{opacity:0,transform:'rotate(-90deg) scale(.6)'},{opacity:1,transform:'none'}]};
    El.prototype._fx=function(out){var me=this,name=this.getAttribute(out?'exit':'enter')||(out?this.getAttribute('enter'):null),k=FX[name],done=function(){me._fa=null;if(out)me.style.visibility='hidden';fire(me,out?'exitend':'enterend',{})};
      if(this._fa){try{this._fa.cancel()}catch(e){}this._fa=null}
      if(!out)this.style.visibility='';
      if(!k||typeof this.animate!=='function'){done();return}
      if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)k=FX.fade;
      var a=this._fa=this.animate(out?k.slice().reverse():k,{duration:+this.getAttribute(out?'exit-ms':'enter-ms')||220,easing:out?'ease-in':'cubic-bezier(.2,.9,.3,1.2)',fill:'both'});
      a.onfinish=function(){if(me._fa!==a)return;try{a.cancel()}catch(e){}done()}};
    El.prototype.hide=function(){this.setAttribute('hide','')};El.prototype.show=function(){this.removeAttribute('hide')};
    // a loop plays the motion again every loop-gap ms (1100 by default) without waiting for the spring to settle, so a spinner keeps turning; the sound plays once
    El.prototype._loop=function(){var me=this;clearTimeout(this._lt);if(loops(this))this._lt=setTimeout(function(){if(loops(me)&&me.isConnected&&me._p){me._p.play(true);me._loop()}},+this.getAttribute('loop-gap')||1100)};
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
      // hold: the fill rises while the pointer (or Space/Enter) is down
      var hS=0,hT=0,hStep=function(now){if(!hS)return;var v=Math.min(1,(now-hS)/(+me.getAttribute('hold')||800));if(me._p)me._p.value(v);
        if(v>=1){hS=0;me.setAttribute('held','');fire(me,'hold',{});me.play();return}hT=requestAnimationFrame(hStep)};
      var hDown=function(e){if(!me.hasAttribute('hold')||hS||me.hasAttribute('held'))return;if(e.type==='keydown'){if((e.key!==' '&&e.key!=='Enter')||e.repeat)return;e.preventDefault()}
        if(typeof requestAnimationFrame!=='function')return;hS=performance.now()||.001;hT=requestAnimationFrame(hStep)};
      var hUp=function(){if(!hS)return;hS=0;if(typeof cancelAnimationFrame==='function')cancelAnimationFrame(hT);if(me._p)me._p.value(0);fire(me,'holdcancel',{})};
      this.addEventListener('pointerdown',hDown);this.addEventListener('keydown',hDown);
      ['pointerup','pointerleave','pointercancel','keyup','blur'].forEach(function(n){me.addEventListener(n,hUp)});
      this.addEventListener('contextmenu',function(e){if(me.hasAttribute('hold'))e.preventDefault()});
      if(this.hasAttribute('hide'))this.style.visibility='hidden';else if(this.hasAttribute('enter'))this._fx(false);
      if(t==='load'||loops(this))setTimeout(go,0);
      if(t==='visible'&&typeof IntersectionObserver!=='undefined'){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){go();io.disconnect()}})});io.observe(this)}
    };
    // a new value eases the fill already drawn; adding or removing value, or anything else, draws the icon again
    El.prototype.attributeChangedCallback=function(a,was,now){if(!this.isConnected)return;
      if(a==='value'&&was!==null&&now!==null&&this._p&&this.querySelector('rect[data-mg-fill]')){this._p.value(now);return}
      if(a==='hide'){if((was===null)!==(now===null)){this._fx(now!==null);if(now===null&&this.getAttribute('trigger')!=='none'&&this.getAttribute('trigger')!=='manual')this.play()}return}
      if(a==='held'){if(now===null&&this._p)this._p.value(0);return}
      if(a==='loop'||a==='loop-gap'){if(loops(this))this.play();else clearTimeout(this._lt);return}
      if(a==='state'&&was!==now&&!this.hasAttribute('states')&&(PHASE[now]||PHASE[was])){this._render();fire(this,'statechange',{state:now,from:was});return}
      if(a==='state'&&was!==now&&this.hasAttribute('states')){var g0=this.querySelector('[data-mg-ghost]');if(g0)this.removeChild(g0);var b0=this.innerHTML;this._render();swap(this,b0);
        this.play();fire(this,'statechange',{state:now,from:was});return}
      if(a==='on'&&(was===null)!==(now===null)){var g=this.querySelector('[data-mg-ghost]');if(g)this.removeChild(g);var before=this.innerHTML;this._render();swap(this,before);
        if(this._p)this._p.play();return}
      this._render()};
    El.prototype._render=function(){
      var on=this.hasAttribute('on'),n=on&&REG[this.getAttribute('on-name')]?this.getAttribute('on-name'):this.getAttribute('name'),mt=this.hasAttribute('match-text');
      if(this.hasAttribute('toggle')){this.setAttribute('aria-pressed',on?'true':'false');if(!this.hasAttribute('role'))this.setAttribute('role','button');if(!this.hasAttribute('tabindex'))this.setAttribute('tabindex','0')}
      var st=this.getAttribute('state'),S=st!==null?statesOf(this)[st]:null;if(S&&REG[S.n])n=S.n;else S=null;var run=!this.hasAttribute('states')&&PHASE[st]||null;
      // hold draws the icon empty and ready to fill, as a button that cannot be selected or long-press-saved
      var hold=this.hasAttribute('hold'),val=this.getAttribute('value');if(hold){if(val===null)val=this.hasAttribute('held')?'1':'0';if(!this.hasAttribute('role'))this.setAttribute('role','button');if(!this.hasAttribute('tabindex'))this.setAttribute('tabindex','0');
        this.style.userSelect=this.style.webkitUserSelect='none';this.style.touchAction='none';this.style.cursor=this.style.cursor||'pointer'}
      if(mt&&!this.style.verticalAlign)this.style.verticalAlign='-0.25em'; // sit on the text baseline like a letter
      // match-text: 1.25em tall and a line weight to suit the font weight around it; a size or stroke written on the icon still wins
      var sty=(S&&S.v)||(on&&this.getAttribute('on-variant'))||this.getAttribute('variant')||'outline',bg='';
      // solid details: painted in --mg-bg when the page sets it (cheaper to animate), cut as real holes when it does not
      if(sty==='solid'||val!==null)bg=this.style.getPropertyValue('--mg-bg').trim()||pageBg();
      if(n&&!REG[n]&&LATE.indexOf(this)<0)LATE.push(this);
      this.innerHTML=svg(n,{style:sty,bg:bg,state:run,size:this.getAttribute('size')||(mt?'1.25em':24),title:this.getAttribute('label'),value:val,from:this.getAttribute('fill-from'),outline:hold||(this.hasAttribute('fill-outline')&&this.getAttribute('fill-outline')!=='false'),
        stroke:this.getAttribute('stroke')||(mt?textWeight(this):null),inline:mt,absolute:this.hasAttribute('absolute-stroke')&&this.getAttribute('absolute-stroke')!=='false'});
      // trigger="none": plain SVG, nothing set up for motion unless something calls play()
      this._n=n;this._p=this.getAttribute('trigger')==='none'&&val===null?null:attach(this,n);if(run||this._run)live(this,run,n);
    };
    El.prototype.play=function(){if(!this._p&&this._n)this._p=attach(this,this._n);if(this._p)this._p.play();this._loop()};
    // el.state = 'done' does the same as the state attribute
    Object.defineProperty(El.prototype,'state',{get:function(){return this.getAttribute('state')},set:function(v){if(v===null||v===undefined)this.removeAttribute('state');else this.setAttribute('state',String(v))}});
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
