// Writes web/src/data/icon-meta.json: for each icon, its sound name and a short plain-words account of its motion.
// Only words go out (no paths, no spring numbers), so paid drawing data stays private.
const fs=require('fs');const d=require('../data/icons.json');
const VERB={r:['turns','spins'],s:['pops','pops in'],sx:['stretches','stretches'],sy:['squashes','springs up'],tx:['slides','slides in'],ty:['bounces','drops in']};
const vague=id=>/^[a-z]?\d*$/.test(id)||id.length<3||/^(s|g|body|base|shape|main|bg)$/.test(id);
const words=id=>id.replace(/[-_]/g,' ').replace(/(\D)(\d)/g,'$1 $2').replace(/\d+/g,'').trim();
const ALIAS={han:'handle',bas:'basket',wh:'wheels',hd:'handle',lg:'legs',sh:'shackle',spk:'speaker',st:'stem',cur:'cursor',bdg:'badge',badge:'badge',g:'symbol',sym:'symbol',clap:'clapper',arr:'arrow',arrs:'arrows',pil:'pillows',win:'window',btn:'button',str:'string',bub:'bubbles',d:'dots'};
const plural=v=>v.replace(/^(\w+?)(es|s)\b/,(m,a,b)=>/(sh|ch|ss|x)$/.test(a)?a:(b==='es'&&!/(sh|ch|ss|x)$/.test(a)?a+'e':a));
const out={};
for(const ic of d.icons){
  const subj=new Map(),anon=[];
  for(const a of ic.A||[]){
    const big=a.p==='r'&&Math.abs(a.from||0)>=150, intro=a.from!==undefined&&a.p!=='r';
    const v=(VERB[a.p]||['moves','moves'])[big||intro?1:0];
    const ids=[...new Set(a.l.split(' ').map(x=>ALIAS[x]||(vague(x)?null:words(x))).filter(Boolean))];
    if(!ids.length){if(!anon.includes(v))anon.push(v);continue}
    const who=ids.slice(0,2).join(' and '),many=ids.length>1||(/s$/.test(ids[0])&&!/ss$/.test(ids[0]));
    if(!subj.has(who))subj.set(who,{many,v:[]});const e=subj.get(who);const vv=many?plural(v):v;if(!e.v.includes(vv))e.v.push(vv)}
  const list=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0]||'';
  let parts=[...subj].slice(0,3).map(([w,e])=>'the '+w+' '+list(e.v.slice(0,2)));if(anon.length&&parts.length<3)parts.unshift('the icon '+list(anon.slice(0,2)));
  let sentence=list(parts);if(sentence)sentence=sentence[0].toUpperCase()+sentence.slice(1)+'.';
  out[ic.n]={s:ic.s,m:sentence};
}
fs.writeFileSync('/home/claude/web/src/data/icon-meta.json',JSON.stringify(out));
console.log(Object.keys(out).length,'icons');for(const n of ['tooth-shine','pot-lid-open','bell-ringing','chat-lock','care-wash-30','house-chimney-smoke','fridge-lock'])console.log(n,'|',out[n].s,'|',out[n].m);
