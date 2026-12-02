// Magic Glyphs for Vue 3. Usage: <MagicGlyph name="heart" variant="duotone" trigger="hover" :size="32" label="Like" />
const {h,ref,computed,onMounted,onBeforeUnmount,watch,defineComponent}=require('vue');const MG=require('../web/runtime.js');
const MagicGlyph=defineComponent({name:'MagicGlyph',
  props:{name:{type:String,required:true},variant:{type:String,default:'outline'},size:{type:[Number,String],default:24},trigger:{type:String,default:'hover'},label:String,sound:Boolean,soundOptions:Object,value:{type:[Number,String],default:undefined},fillFrom:String,stroke:{type:[Number,String],default:undefined},absoluteStroke:Boolean},
  setup(props,{expose}){
    const el=ref(null);let player=null;
    let valNow=props.value;
    const filled=computed(()=>props.value!==undefined&&props.value!==null);
    // the value is read when the icon is drawn but is not a dependency: changing it eases the fill instead of redrawing
    const html=computed(()=>{filled.value;return MG.svg(props.name,{style:props.variant,size:props.size,title:props.label,value:filled.value?valNow:undefined,from:props.fillFrom,stroke:props.stroke,absolute:props.absoluteStroke})});
    const bind=()=>{if(el.value)player=MG.attach(el.value,props.name)};
    const play=()=>player&&player.play();
    let io=null;
    onMounted(()=>{bind();if(props.trigger==='load')play();
      if(props.trigger==='visible'&&typeof IntersectionObserver!=='undefined'&&el.value){io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){play();io.disconnect();io=null}}));io.observe(el.value)}});
    onBeforeUnmount(()=>{if(io)io.disconnect()});
    watch(html,()=>Promise.resolve().then(bind));
    watch(()=>props.value,v=>{valNow=v;if(filled.value&&player)player.value(v)});
    expose({play,value:v=>player&&player.value(v)});
    return()=>{const so={};if(props.soundOptions)for(const k of ['sound','volume','pitch','speed','tone','pan','move','delay','src'])if(props.soundOptions[k]!==undefined)so['sound-'+(k==='sound'?'name':k)]=String(props.soundOptions[k]);return h('span',{...so,ref:el,sound:props.sound?'':undefined,style:{display:'inline-flex'},innerHTML:html.value,
      onMouseenter:props.trigger==='hover'?play:undefined,onFocusin:props.trigger==='hover'?play:undefined,onClick:props.trigger==='hover'||props.trigger==='click'?play:undefined})};
  }});
// (Vue renders `default` as a boolean HTML attribute on the server, so the on state goes in `default-on`.)
// A speaker button visitors use to turn icon sounds on or off; their choice is remembered in the browser.
const SoundToggle=defineComponent({name:'SoundToggle',props:{defaultOn:Boolean,size:{type:[Number,String],default:20},labelOn:String,labelOff:String,showLabel:Boolean},
  setup(props){return()=>h('magic-glyphs-sound-toggle',{'default-on':props.defaultOn?'':undefined,size:String(props.size),'label-on':props.labelOn,'label-off':props.labelOff,'show-label':props.showLabel?'':undefined})}});
module.exports={MagicGlyph,SoundToggle,register:MG.register,sound:MG.sound};
