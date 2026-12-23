// Magic Glyphs for Vue 3. Usage: <MagicGlyph name="heart" variant="duotone" trigger="hover" :size="32" label="Like" />
const {h,ref,computed,onMounted,onBeforeUnmount,watch,defineComponent}=require('vue');const MG=require('../web/index.js');
const MagicGlyph=defineComponent({name:'MagicGlyph',
  props:{name:{type:String,required:true},variant:{type:String,default:'outline'},size:{type:[Number,String],default:24},trigger:{type:String,default:'hover'},label:String,sound:Boolean,soundOptions:Object,value:{type:[Number,String],default:undefined},fillFrom:String,stroke:{type:[Number,String],default:undefined},absoluteStroke:Boolean,matchText:Boolean,on:Boolean,onName:String,onVariant:String,fillOutline:Boolean,state:String},
  setup(props,{expose}){
    const el=ref(null);let player=null;
    let valNow=props.value;
    const filled=computed(()=>props.value!==undefined&&props.value!==null);
    // the value is read when the icon is drawn but is not a dependency: changing it eases the fill instead of redrawing
    // two states: on swaps to onName and/or onVariant. matchText: 1.25em tall, with a line weight read from the font weight once mounted.
    const tw=ref(null),cur=computed(()=>props.on&&props.onName&&MG.has(props.onName)?props.onName:props.name);
    const html=computed(()=>{filled.value;return MG.svg(cur.value,{state:props.state,style:(props.on&&props.onVariant)||props.variant,size:props.matchText&&(props.size===24||props.size==='24')?'1.25em':props.size,title:props.label,value:filled.value?valNow:undefined,from:props.fillFrom,outline:props.fillOutline,stroke:props.stroke!==undefined&&props.stroke!==null?props.stroke:(props.matchText?tw.value:undefined),inline:props.matchText,absolute:props.absoluteStroke})});
    const bind=()=>{if(el.value)player=MG.attach(el.value,cur.value)};
    const play=()=>player&&player.play();
    let io=null,grp=null,wasOn=props.on,lived=null;
    // live states: state="waiting" | "working" | "done" | "failed"
    const go=()=>{const s=MG.states[props.state]||null;if(!el.value||!(s||lived))return;MG.live(el.value,s,cur.value);lived=s};
    onMounted(()=>{bind();go();if(props.sound&&MG.sound&&MG.sound.ready)MG.sound.ready();if(props.matchText&&el.value)tw.value=MG.textWeight(el.value);if(props.trigger==='load')play();
      if(props.trigger==='parent'&&el.value){grp=MG.group(el.value);if(grp){grp.addEventListener('mouseenter',play);grp.addEventListener('focusin',play)}}
      if(props.trigger==='visible'&&typeof IntersectionObserver!=='undefined'&&el.value){io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){play();io.disconnect();io=null}}));io.observe(el.value)}});
    onBeforeUnmount(()=>{if(el.value)MG.live(el.value,null);if(io)io.disconnect();if(grp){grp.removeEventListener('mouseenter',play);grp.removeEventListener('focusin',play)}});
    watch(html,(now,before)=>Promise.resolve().then(()=>{bind();go();if(wasOn!==props.on){wasOn=props.on;if(el.value)MG.swap(el.value,before);play()}}));
    watch(()=>props.value,v=>{valNow=v;if(filled.value&&player)player.value(v)});
    expose({play,value:v=>player&&player.value(v)});
    return()=>{const so={};if(props.soundOptions)for(const k of ['sound','volume','pitch','speed','tone','pan','move','space','delay','src'])if(props.soundOptions[k]!==undefined)so['sound-'+(k==='sound'?'name':k)]=String(props.soundOptions[k]);return h('span',{...so,ref:el,sound:props.sound?'':undefined,style:props.matchText?{display:'inline-flex',verticalAlign:'-0.25em'}:{display:'inline-flex'},innerHTML:html.value,
      onMouseenter:props.trigger==='hover'?play:undefined,onFocusin:props.trigger==='hover'?play:undefined,onClick:props.trigger==='hover'||props.trigger==='click'?play:undefined})};
  }});
// (Vue renders `default` as a boolean HTML attribute on the server, so the on state goes in `default-on`.)
// A speaker button visitors use to turn icon sounds on or off; their choice is remembered in the browser.
const SoundToggle=defineComponent({name:'SoundToggle',props:{defaultOn:Boolean,size:{type:[Number,String],default:20},labelOn:String,labelOff:String,showLabel:Boolean},
  setup(props){return()=>h('magic-glyphs-sound-toggle',{'default-on':props.defaultOn?'':undefined,size:String(props.size),'label-on':props.labelOn,'label-off':props.labelOff,'show-label':props.showLabel?'':undefined})}});
module.exports={MagicGlyph,SoundToggle,register:MG.register,sound:MG.sound};
