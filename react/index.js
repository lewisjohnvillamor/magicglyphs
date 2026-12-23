'use client';
// Magic Glyphs for React. Usage: <MagicGlyph name="heart" variant="duotone" trigger="hover" size={32} label="Like" />
// value={0.6} fills the icon to 60% (fillFrom="bottom" | "left" | "top" | "right"); a new value eases the fill without redrawing.
// stroke={1.25} sets the line weight (2 by default); absoluteStroke keeps that weight in pixels at any size.
// matchText sizes the icon to the text around it and picks a line weight for its font weight. trigger="parent" plays when the button or link around it is hovered.
// Two states: <MagicGlyph name="play" onName="pause" on={playing} /> or name="heart" onVariant="solid" on={liked}.
// Live states on any icon: <MagicGlyph name="terminal" state={status} sound /> with "waiting", "working", "done" or "failed".
// Renders the SVG on the server and the client; animation attaches after mount.
const React=require('react');const MG=require('../web/index.js');
function MagicGlyph(props){
  const {name,variant='outline',size=24,trigger='hover',label,className,style,sound,soundOptions,value,fillFrom,stroke,absoluteStroke,matchText,on,onName,onVariant,fillOutline,state}=props;
  const ref=React.useRef(null),player=React.useRef(null),val=React.useRef(value);val.current=value;const filled=value!==undefined&&value!==null;
  // two states: on swaps to onName and/or onVariant. matchText: 1.25em tall, with a line weight read from the font weight once mounted.
  const cur=on&&onName&&MG.has(onName)?onName:name,curVariant=(on&&onVariant)||variant,[tw,setTw]=React.useState(null),before=React.useRef(''),wasOn=React.useRef(!!on);
  const html=React.useMemo(()=>MG.svg(cur,{state,style:curVariant,size:matchText&&props.size===undefined?'1.25em':size,title:label,value:filled?val.current:undefined,from:fillFrom,outline:!!fillOutline,stroke:stroke!==undefined&&stroke!==null?stroke:(matchText?tw:undefined),inline:!!matchText,absolute:absoluteStroke}),[cur,state,curVariant,size,label,filled,fillFrom,fillOutline,stroke,absoluteStroke,matchText,tw]);
  React.useEffect(()=>{if(matchText&&ref.current)setTw(MG.textWeight(ref.current))},[matchText]);
  // an icon with sound starts fetching the sound engine when it mounts, so it is ready by the first hover
  React.useEffect(()=>{if(sound&&MG.sound&&MG.sound.ready)MG.sound.ready()},[sound]);
  React.useEffect(()=>{
    if(!ref.current)return;player.current=MG.attach(ref.current,cur);
    if(wasOn.current!==!!on){wasOn.current=!!on;MG.swap(ref.current,before.current);player.current.play()}before.current=html;
    if(trigger==='parent'){const g=MG.group(ref.current),go=()=>player.current&&player.current.play();if(g){g.addEventListener('mouseenter',go);g.addEventListener('focusin',go);return()=>{g.removeEventListener('mouseenter',go);g.removeEventListener('focusin',go)}}}
    if(trigger==='load')player.current.play();
    if(trigger==='visible'&&typeof IntersectionObserver!=='undefined'){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){player.current.play();io.disconnect()}}));io.observe(ref.current);return()=>io.disconnect()}
  },[html,trigger,cur,on]);
  // live states: state="waiting" | "working" | "done" | "failed" moves and sounds the icon for that state
  const live=React.useRef(null);
  React.useEffect(()=>{if(!ref.current||!(MG.states[state]||live.current))return;MG.live(ref.current,state,cur);live.current=MG.states[state]||null},[html,state,cur]);
  React.useEffect(()=>()=>{if(ref.current)MG.live(ref.current,null)},[]);
  React.useEffect(()=>{if(filled&&player.current)player.current.value(value)},[value,filled]);
  const play=()=>player.current&&player.current.play();
  React.useImperativeHandle(props.playerRef,()=>({play,value:v=>player.current&&player.current.value(v)}),[]);
  const so={};if(soundOptions)for(const k of ['sound','volume','pitch','speed','tone','pan','move','space','delay','src'])if(soundOptions[k]!==undefined)so['sound-'+(k==='sound'?'name':k)]=String(soundOptions[k]);
  return React.createElement('span',{...so,ref,className,sound:sound?'':undefined,style:Object.assign(matchText?{display:'inline-flex',verticalAlign:'-0.25em'}:{display:'inline-flex'},style),
    onMouseEnter:trigger==='hover'?play:undefined,onFocus:trigger==='hover'?play:undefined,onClick:trigger==='hover'||trigger==='click'?play:undefined,
    dangerouslySetInnerHTML:{__html:html}});
}
// A speaker button visitors use to turn icon sounds on or off; their choice is remembered in the browser.
function SoundToggle(props){const {defaultOn=false,size=20,labelOn,labelOff,showLabel,className,style}=props;
  return React.createElement('magic-glyphs-sound-toggle',{default:defaultOn?'on':'off',size:String(size),'label-on':labelOn,'label-off':labelOff,'show-label':showLabel?'':undefined,class:className,className,style,suppressHydrationWarning:true,
    // the element draws its own button, possibly before React hydrates; an empty innerHTML tells React not to compare or touch those children
    dangerouslySetInnerHTML:EMPTY})}
const EMPTY={__html:''};
module.exports={MagicGlyph,SoundToggle,register:MG.register,sound:MG.sound};
