/* <magic-illustration>: plays a Magic Glyphs illustration (a detailed, animated SVG from the paid packs).
   <magic-illustration src="/illustrations/lotus.svg" trigger="view" sound="glow"></magic-illustration>
   trigger: view (default, plays once when it scrolls into sight), tap, hover, load, manual.
   Methods: play(), reset(). Events: load, play, end, error. It fetches only the file you point it at. */
(function(){
  if(typeof window==='undefined'||!window.customElements||customElements.get('magic-illustration'))return;
  var CSS=':host{display:inline-block;width:240px;aspect-ratio:8/9;line-height:0;-webkit-tap-highlight-color:transparent}:host([hidden]){display:none}svg{width:100%;height:100%;display:block;overflow:visible}:host([trigger=tap]),:host([trigger=hover]){cursor:pointer}';
  function clean(svg){ // the file is yours, but nothing in it may run: scripts, event handlers and outside links are removed
    svg.querySelectorAll('script,foreignObject,iframe,object,embed').forEach(function(n){n.remove()});
    svg.querySelectorAll('*').forEach(function(n){for(var i=n.attributes.length-1;i>=0;i--){var a=n.attributes[i],v=(a.value||'').replace(/\s/g,'').toLowerCase();
      if(/^on/i.test(a.name)||((a.name==='href'||a.name==='xlink:href')&&v.charAt(0)!=='#')||v.indexOf('javascript:')>-1)n.removeAttribute(a.name)}});
    return svg}
  function El(){var e=Reflect.construct(HTMLElement,[],El);e._r=e.attachShadow({mode:'open'});e._n=0;return e}
  El.prototype=Object.create(HTMLElement.prototype);El.prototype.constructor=El;Object.setPrototypeOf(El,HTMLElement);
  El.observedAttributes=['src','trigger'];
  El.prototype.connectedCallback=function(){var s=this;
    if(!s._on){s._on=1;
      s.addEventListener('click',function(){if(s._t()==='tap')s.play()});
      s.addEventListener('pointerenter',function(e){if(s._t()==='hover'&&e.pointerType!=='touch')s.play()});
      s.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&s._t()==='tap'){e.preventDefault();s.play()}})}
    s._load()};
  El.prototype.disconnectedCallback=function(){if(this._io){this._io.disconnect();this._io=null}clearTimeout(this._e)};
  El.prototype.attributeChangedCallback=function(n,a,b){if(a!==b&&this.isConnected){if(n==='src')this._load();else this._arm()}};
  El.prototype._t=function(){var t=this.getAttribute('trigger');return /^(tap|hover|load|manual)$/.test(t)?t:'view'};
  El.prototype._fire=function(n,d){this.dispatchEvent(new CustomEvent(n,{bubbles:true,composed:true,detail:d||{}}))};
  El.prototype._load=function(){var s=this,src=s.getAttribute('src'),n=++s._n;if(!src)return;
    fetch(src).then(function(r){if(!r.ok)throw new Error('The illustration could not be loaded ('+r.status+').');return r.text()}).then(function(t){
      if(n!==s._n)return;var doc=new DOMParser().parseFromString(t,'image/svg+xml'),svg=doc.documentElement;
      if(!svg||svg.nodeName.toLowerCase()!=='svg')throw new Error('That file is not an SVG.');
      clean(svg);var st=document.createElement('style');st.textContent=CSS;s._r.textContent='';s._r.appendChild(st);s._r.appendChild(document.importNode(svg,true));
      var title=s._r.querySelector('title');if(!s.hasAttribute('aria-label')&&title)s.setAttribute('aria-label',title.textContent);if(!s.hasAttribute('role'))s.setAttribute('role','img');
      s._ready=1;s.reset();s._fire('load');s._arm()}).catch(function(e){if(n===s._n)s._fire('error',{message:e.message})})};
  El.prototype._anims=function(){var svg=this._r.querySelector('svg');return svg&&svg.getAnimations?svg.getAnimations({subtree:true}):[]};
  El.prototype._arm=function(){var s=this,t=s._t();if(!s._ready)return;if(s._io){s._io.disconnect();s._io=null}
    if(t==='tap'){if(!s.hasAttribute('tabindex'))s.tabIndex=0}
    if(t==='load')s.play();
    else if(t==='view'){if(!('IntersectionObserver' in window)){s.play();return}
      s._io=new IntersectionObserver(function(en){if(en[0].isIntersecting){s._io.disconnect();s._io=null;s.play()}},{threshold:.4});s._io.observe(s)}};
  // back to the first frame (the closed flower), held still
  El.prototype.reset=function(){clearTimeout(this._e);this._anims().forEach(function(a){try{a.pause();a.currentTime=0}catch(e){}})};
  El.prototype.play=function(){var s=this,end=0;if(!s._ready)return;clearTimeout(s._e);
    s._anims().forEach(function(a){try{a.currentTime=0;a.play();var c=a.effect&&a.effect.getComputedTiming();if(c&&isFinite(c.endTime))end=Math.max(end,c.endTime)}catch(e){}});
    var snd=s.getAttribute('sound'),mg=window.MagicGlyphs;if(snd&&mg&&mg.sound&&mg.sound.play)try{mg.sound.play(snd,s)}catch(e){}
    s._fire('play');s._e=setTimeout(function(){s._fire('end')},end||0)};
  customElements.define('magic-illustration',El);
})();
