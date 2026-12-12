#!/usr/bin/env node
// Magic Glyphs MCP server: lets a coding agent search the icon set and fetch an icon in the form the project needs.
// The MCP libraries are not installed with the icon package, to keep it small. Run this server through the
// companion package instead:  npx -y magic-glyphs-mcp
let McpServer,StdioServerTransport,z;
try{({McpServer}=require('@modelcontextprotocol/sdk/server/mcp.js'));({StdioServerTransport}=require('@modelcontextprotocol/sdk/server/stdio.js'));({z}=require('zod'))}
catch(e){process.stderr.write('magic-glyphs: the MCP server needs its companion package. Run: npx -y magic-glyphs-mcp\n');process.exit(1)}
const L=require('../lib.js');
const server=new McpServer({name:'magic-glyphs',version:require('../package.json').version});
const text=t=>({content:[{type:'text',text:t}]}),err=t=>({content:[{type:'text',text:t}],isError:true});
server.registerTool('search_icons',{title:'Search icons',
  description:'Search the Magic Glyphs animated icon set by keyword. Returns icon names with category and tags, best match first. Use this before get_icon to find the right name.',
  inputSchema:{query:z.string().describe('Words describing the icon, e.g. "shopping cart" or "delete"'),category:z.string().optional().describe('Limit to one category; see list_categories'),limit:z.number().int().min(1).max(100).optional().describe('Maximum results, default 20')},
  annotations:{readOnlyHint:true}},
  async({query,category,limit})=>{
    if(category&&!L.categories()[category])return err('No category "'+category+'". Categories: '+Object.keys(L.categories()).sort().join(', '));
    const r=L.search(query,{category,limit:limit||20});
    const Lic=require('../licence.js'),paid=r.filter(x=>!Lic.isFree(x.name)).length;
    // say plainly when a match exists but is in the paid library, so the assistant can tell the user instead of reporting nothing
    const note=paid&&!Lic.current().ok?'\n\n'+(paid===r.length?'None of these is in the free set: ':paid+' of these are not in the free set: ')+'icons without "free" are in the full library and need a licence key ('+buy+'). Then: npx magic-glyphs login YOUR-KEY':'';
    return text(r.length?r.map(x=>x.name+'  ['+x.category+(Lic.isFree(x.name)?', free':', full library')+']  '+x.tags).join('\n')+note:'No icons match "'+query+'". Try fewer or more general words.')});
server.registerTool('list_categories',{title:'List categories',description:'List the icon categories with how many icons each has.',inputSchema:{},annotations:{readOnlyHint:true}},
  async()=>{const c=L.categories();return text(Object.keys(c).sort().map(k=>k+': '+c[k]).join('\n')+'\ntotal: '+L.total)});
server.registerTool('get_icon',{title:'Get icon',
  description:'Get one icon ready to use. format: "html" (custom element tag, needs the magic-glyphs script on the page), "react" or "vue" (component file source, needs the magic-glyphs npm package), "svg" (static SVG markup, no animation), "lottie" (animated Lottie JSON for iOS, Android, Windows, macOS and Flutter), "json" (raw icon data). Returns the suggested file name and the content.',
  inputSchema:{name:z.string().describe('Exact icon name from search_icons'),format:z.enum(L.FORMATS.filter(f=>!['gif','apng','webm','mp4','wav','spritesheet','unity'].includes(f))).optional().describe('Default "html"'),style:z.enum(L.STYLES).optional().describe('Default "outline"'),
    color:z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/).optional().describe('Hex colour for svg and lottie output'),secondary:z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/).optional().describe('Hex duotone fill colour'),size:z.number().positive().max(2048).optional().describe('Pixel size for svg and html'),stroke:z.number().min(1).max(2.5).optional().describe('Line weight, 1 to 2.5 (default 1.75): lighter beside light text, heavier beside bold')},
  annotations:{readOnlyHint:true}},
  async({name,format,style,color,secondary,size,stroke})=>{
    if(!L.byName.has(name)&&L.known.has(name)){const Lic=require('../licence.js');return err(Lic.current().ok?'"'+name+'" is in the paid set. The licence is valid, but the full set is not on this computer yet. Run: npx magic-glyphs sync':Lic.lockedMessage([name])+'\nTell the user this icon needs a Magic Glyphs licence, or pick a free icon instead (search results marked "free").')}
    if(!L.byName.has(name)){const s=L.search(name,{limit:5}).map(x=>x.name);return err('No icon named "'+name+'".'+(s.length?' Did you mean: '+s.join(', ')+'?':' Use search_icons to find one.'))}
    {const Lic=require('../licence.js'),paid=L.locked([name]);if(paid.length)return err(Lic.lockedMessage(paid))}
    try{const f=L.render(name,format||'html',{style,color,secondary,size,stroke});require('../tools/usage.js').send('local-mcp',[[name,'get']],{quiet:true});return text('File: '+f.file+'\n\n'+f.text)}catch(e){return err(e.message)}});
server.registerTool('list_sounds',{title:'List sounds',
  description:'List the built-in icon sounds by family, and how to change an icon\'s sound or give it your own audio file or designed sound. Use it when the user wants a different or custom sound.',
  inputSchema:{family:z.string().optional().describe('Only one family, e.g. "alerts" or "game"')},annotations:{readOnlyHint:true}},
  async({family})=>{const g=L.MG.sound.groups();delete g.yours;if(family&&!g[family])return err('No sound family "'+family+'". Families: '+Object.keys(g).join(', '));
    const fams=family?{[family]:g[family]}:g;
    const S=L.MG.sound,line=k=>{const b=fams[k].filter(n=>S.builtIn(n)),x=fams[k].filter(n=>!S.builtIn(n));return k+': '+b.join(', ')+(x.length?'\n  extra pack: '+x.join(', '):'')};
    return text(Object.keys(fams).map(line).join('\n')+'\n\nBuilt-in sounds always work. Sounds listed under "extra pack" need the pack loaded once on the page: import pack from \'magic-glyphs/sounds\'; MagicGlyphs.sound.add(pack); or <script src="https://cdn.jsdelivr.net/npm/magic-glyphs/web/sounds-more.js"></script> after the runtime. Icons made in the icon maker carry their sound, so they need nothing extra.'+'\nUse one on an element: <magic-glyph name="bell" sound sound-name="ping"></magic-glyph>; in React or Vue: soundOptions={{ sound: \'ping\' }}.'+
      '\nYour own audio file: sound-src="/sounds/x.mp3" (React and Vue: soundOptions={{ src: \'/sounds/x.mp3\' }}), or MagicGlyphs.sound.define(\'name\', { src: \'/sounds/x.mp3\' }).'+
      '\nA designed sound: MagicGlyphs.sound.define(\'name\', { synth: [[\'t\', hz, startSec, lengthSec, level, wave, endHz?], [\'n\', fromHz, toHz, startSec, lengthSec, level, focus?]] }). MagicGlyphs.sound.steps(\'chime\') returns the steps of a built-in sound to start from.'+
      '\nSettings: volume 0-2, pitch -12..12 semitones, speed 0.5-2, tone -1..1, pan 0-1, delay ms or "auto". Details: https://magicglyphs.com/docs/sound/')});
server.registerTool('usage_guide',{title:'Usage guide',description:'How to install and use Magic Glyphs in a given kind of project.',
  inputSchema:{platform:z.enum(['html','react','vue','angular','wordpress','shopify','rust','ios','android','windows','flutter']).describe('The project type')},annotations:{readOnlyHint:true}},
  async({platform})=>text(require('./guides.js')[platform]));

// ---------------- new in 0.9: previews, the icon maker, moving from other icon sets, whole-screen suggestions ----------------
const fs=require('fs'),path=require('path'),Lic=require('../licence.js');
const image=(buf,mime)=>({type:'image',data:Buffer.from(buf).toString('base64'),mimeType:mime||'image/png'});
const both=(t,img)=>({content:[{type:'text',text:t},img]});
const HEX=z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
const paidOk=()=>Lic.current().ok;
const buy='https://magicglyphs.com/#pricing';
// where icons made here are saved: the first folder in MAGIC_GLYPHS_CUSTOM, or ./magic-glyphs-icons in the project
const saveDir=(want)=>{if(want)return path.resolve(want);const c=(process.env.MAGIC_GLYPHS_CUSTOM||'').split(path.delimiter).filter(Boolean)[0];
  if(c&&(!fs.existsSync(c)||fs.statSync(c).isDirectory()))return path.resolve(c);return path.resolve('magic-glyphs-icons')};
const madeDirs=new Set();
function artwork(svg,file){
  if(svg&&file)throw new Error('Give either svg or file, not both.');
  if(svg)return svg;if(!file)throw new Error('Give the artwork: svg (the SVG markup) or file (a path to an .svg or .png file).');
  const f=path.resolve(file);if(!fs.existsSync(f))throw new Error('No such file: '+file);if(fs.statSync(f).size>20e6)throw new Error('That file is over 20 MB.');
  if(/\.svg$/i.test(f))return fs.readFileSync(f,'utf8');if(/\.png$/i.test(f))return fs.readFileSync(f);
  throw new Error('Use an .svg or .png file. Save JPG or WebP images as PNG first.')}
const MK=()=>require('../tools/maker.js');
// files under a folder that may import icons
function projectFiles(dir) {
  const out = [], skip = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.nuxt', '.svelte-kit', 'out', 'coverage', '.output', '.vercel']);
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (skip.has(e.name) || e.name.startsWith('.')) continue; const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p); else if (/\.(jsx?|tsx?|vue|svelte|astro|mdx)$/.test(e.name) && fs.statSync(p).size < 1e6) out.push(p); if (out.length > 5000) return; } };
  walk(dir); return out;
}


server.registerTool('preview_icon',{title:'Preview an icon\'s animation',
  description:'See how an icon moves: returns one picture with frames of its animation from start to finish, left to right. Use it to check an icon before suggesting it, or to show the user an icon made with make_icon. Works for library icons the user can use and for icons made with make_icon.',
  inputSchema:{name:z.string().describe('Icon name'),style:z.enum(L.STYLES).optional().describe('Default "outline"'),color:HEX.optional().describe('Hex colour, default near-black'),frames:z.number().int().min(3).max(12).optional().describe('How many frames, default 8')},
  annotations:{readOnlyHint:true}},
  async({name,style,color,frames})=>{
    if(!L.byName.has(name)){if(L.known.has(name))return err(paidOk()?'"'+name+'" is in the paid set but not on this computer yet. Run: npx magic-glyphs sync':Lic.lockedMessage([name]));const s=L.search(name,{limit:5}).map(x=>x.name);return err('No icon named "'+name+'".'+(s.length?' Did you mean: '+s.join(', ')+'?':''))}
    if(L.locked([name]).length)return err(Lic.lockedMessage([name]));
    if(style==='glass')style='duotone';
    const ic=L.byName.get(name),f=MK().filmstrip(L.MG,ic,{style,color,frames});
    return both('"'+name+'" moves for about '+f.seconds+' s. Frames left to right at '+f.times.join(', ')+' s. Sound: '+((ic.S&&ic.S.custom)?'its own custom sound':ic.s||'none')+'.',image(f.png))});

server.registerTool('icon_parts',{title:'Show the parts of a logo or drawing',
  description:'First step of animating the user\'s own logo or drawing. Reads an SVG (markup or file) or a PNG file, splits it into parts the way the icon maker does, and returns a picture with each part in its own colour plus a numbered list (size, position, holes). Use the part numbers with make_icon to give parts their own motion, e.g. "the outer star bounces, the small star spins". A shape with a hole in it is one part; only separately drawn shapes can move on their own.',
  inputSchema:{svg:z.string().max(400000).optional().describe('SVG markup'),file:z.string().optional().describe('Path to an .svg or .png file')},annotations:{readOnlyHint:true}},
  async({svg,file})=>{try{const M=MK(),a=M.load(artwork(svg,file)),d=M.describe(a.parts);
    const col=['red','blue','green','orange','purple','yellow','teal','pink','indigo','brown'];
    return both((a.traced?'Traced from the image. ':'')+a.parts.length+' part'+(a.parts.length>1?'s':'')+', drawn as '+(a.mode==='filled'?'filled shapes':'lines')+':\n'+d.map((p,i)=>p.text+' — '+col[i%col.length]+' in the picture').join('\n')+
      '\n\nNext: make_icon with the same artwork, a motion for everything, and parts: [{part, motion, delay}] for parts that move on their own.'+(paidOk()?'':'\nNote: make_icon needs a Magic Glyphs licence (the icon maker is in every paid plan): '+buy),image(M.partsPicture(L.MG,a.parts,a.mode)))}catch(e){return err(e.message)}});

const MOTION_NAMES=Object.keys(require('../tools/maker.js').MOTIONS);
server.registerTool('make_icon',{title:'Animate a logo or drawing (icon maker)',
  description:'Turn the user\'s own SVG or PNG into an animated icon with sound, like the icon maker at magicglyphs.com/maker. Give a motion for the whole thing and, optionally, a different motion, a start delay or its own timing (amount, speed, bounce) per part (part numbers from icon_parts). Saves the icon as JSON in the project (magic-glyphs-icons/ or the MAGIC_GLYPHS_CUSTOM folder) so get_icon, add_icons and the CLI can use it by name, and returns a preview and ready code. Motions: '+MOTION_NAMES.map(n=>n+' ('+require('../tools/maker.js').MOTIONS[n].about+')').join(', ')+'. Needs a Magic Glyphs licence.',
  inputSchema:{svg:z.string().max(400000).optional().describe('SVG markup'),file:z.string().optional().describe('Path to an .svg or .png file'),
    name:z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/).describe('Lowercase name with dashes, e.g. "acme-logo"'),
    motion:z.enum(MOTION_NAMES).optional().describe('Motion for every part not given its own. Default "pop"'),
    parts:z.array(z.object({part:z.number().int().min(1).describe('Part number from icon_parts'),motion:z.enum(MOTION_NAMES).optional(),delay:z.number().min(0).max(3000).optional().describe('ms before this part starts'),amount:z.number().min(.2).max(2).optional().describe('How far this part moves, 1 = normal'),speed:z.number().min(.5).max(2).optional().describe('How fast this part moves, 1 = normal, 2 = twice as fast'),bounce:z.number().min(.4).max(2).optional().describe('How much this part bounces at the end, 1 = normal'),
      still:z.boolean().optional().describe('Keep this part still'),path:z.object({pts:z.array(z.tuple([z.number(),z.number(),z.number()])).min(2).max(60)}).optional().describe('For motion "path": [[ms, x, y], ...] in grid units (the icon is 24 wide) from where the part starts')})).optional(),
    strength:z.number().min(.2).max(2).optional().describe('How far it moves, 1 = normal'),feel:z.enum(['snappy','normal','bouncy']).optional(),
    sound:z.string().regex(/^[a-z0-9]{1,20}$/).optional().describe('Sound name (see list_sounds or suggest_sounds). Default: the first motion\'s own sound'),
    mode:z.enum(['auto','filled','outline']).optional().describe('auto keeps filled shapes filled and lines as lines'),
    details:z.array(z.number().int().min(1)).optional().describe('Parts that are small inner marks (an eye, a dot), kept as lines in the solid style'),
    tags:z.string().max(200).optional(),save_to:z.string().optional().describe('Folder to save the icon JSON in'),
    format:z.enum(['html','react','vue','svg','lottie','json']).optional().describe('Code to return, default "react"')}},
  async(a)=>{
    if(!paidOk())return err('Making icons needs a Magic Glyphs licence; the icon maker is included in every paid plan. '+(Lic.current().reason||'')+'\nBuy: '+buy+'  Then: npx magic-glyphs login YOUR-KEY\nTell the user, and offer icon_parts (free) to show how their logo would be split.');
    try{const M=MK(),art=M.load(artwork(a.svg,a.file));
      if(L.known.has(a.name)&&!L.custom.has(a.name))return err('"'+a.name+'" is already a library icon name. Pick another name.');
      if(a.sound&&!(L.MG.sound.builtIn(a.sound)||(L.MG.sound.steps&&L.MG.sound.steps(a.sound))))return err('No sound named "'+a.sound+'". Use suggest_sounds or list_sounds.');
      const raw=M.build({name:a.name,parts:art.parts,mode:a.mode,motion:a.motion,each:a.parts,strength:a.strength,feel:a.feel,sound:a.sound,details:a.details,tags:a.tags});
      if(!a.sound&&!L.MG.sound.builtIn(raw.s))raw.s='pop';
      const ic=L.checkIcon(raw,'make_icon'),dir=saveDir(a.save_to);fs.mkdirSync(dir,{recursive:true});
      const file=path.join(dir,a.name+'.json');fs.writeFileSync(file,JSON.stringify(ic)+'\n');L.addCustom(file);madeDirs.add(dir);
      const f=M.filmstrip(L.MG,ic,{}),code=L.render(a.name,a.format||'react',{});
      const desc=M.describe(art.parts),own=(a.parts||[]).map(p=>'part '+p.part+': '+(p.still?'still':(p.motion||a.motion||'pop'))+(p.delay?' after '+p.delay+' ms':'')+(p.amount||p.speed||p.bounce?' with its own timing':'')).join('; ');
      return{content:[{type:'text',text:'Made "'+a.name+'" from '+art.parts.length+' part'+(art.parts.length>1?'s':'')+'. Everything: '+(a.motion||'pop')+(own?'; '+own:'')+'. Sound: '+ic.s+'. Saved to '+file+'.\n'+desc.map(p=>p.text).join('\n')+
        '\nFrames left to right at '+f.times.join(', ')+' s; check the picture matches what the user asked for and adjust if not.'+
        (dir===require('path').resolve('magic-glyphs-icons')?'\nIt works by name in this project from now on: the CLI and this server load ./magic-glyphs-icons automatically.':'\nTo use it by name in other sessions and the CLI, set MAGIC_GLYPHS_CUSTOM='+dir+'.')+' More formats: add_icons with name "'+a.name+'". Fine-tune it visually at https://magicglyphs.com/maker (Import JSON). share_icon makes a link to send it to someone.\n\nFile: '+code.file+'\n\n'+code.text},image(f.png)]}}
    catch(e){return err(e.message)}});

// ---------------- new in 0.18.6: share links and illustrations ----------------
// the same link format as the icon maker's "Copy share link": the icon travels inside the link, nothing is uploaded
const drawingOf=ic=>ic.L.map(l=>l.p.map(p=>p.d).join(' ')).join('|');
// A drawing is also compared by its shape: exporting an icon as SVG and bringing it back with make_icon rewrites every
// number in it, but the strokes still lie in the same places. One list of 9 points per stroke, scaled to the drawing's own box.
const strokeCount=ic=>ic.L.reduce((n,l)=>n+l.p.reduce((m,p)=>m+(p.d.match(/[Mm]/g)||[]).length,0),0);
function shapeOf(ic){const{flatten}=require('../tools/raster.js'),lines=[];
  for(const l of ic.L)for(const p of l.p){let polys;try{polys=flatten(p.d,p.r||null,0.02)}catch(e){continue}
    for(const q of polys){const P=[];for(let i=0;i<q.pts.length;i+=2)P.push([q.pts[i],q.pts[i+1]]);if(!P.length)continue;
      const seg=[0];for(let i=1;i<P.length;i++)seg.push(seg[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const len=seg[seg.length-1],pts=[];
      for(let k=0;k<=8;k++){const t=len*k/8;let i=1;while(i<P.length-1&&seg[i]<t)i++;const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i)],d=(seg[i]||0)-(seg[i-1]||0),f=d>0?(t-seg[i-1])/d:0;pts.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}
      lines.push(pts)}}
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const l of lines)for(const[x,y]of l){if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y}
  const k=Math.max(x1-x0,y1-y0)||1;return lines.map(l=>l.map(([x,y])=>[(x-x0)/k,(y-y0)/k]))}
function sameShape(a,b,tol=0.035){if(a.length!==b.length||!a.length)return false;const used=new Array(b.length).fill(false),near=(s,t,rev)=>s.every((p,i)=>{const q=t[rev?t.length-1-i:i];return Math.abs(p[0]-q[0])<=tol&&Math.abs(p[1]-q[1])<=tol});
  for(const s of a){let hit=-1;for(let j=0;j<b.length&&hit<0;j++)if(!used[j]&&(near(s,b[j],false)||near(s,b[j],true)))hit=j;if(hit<0)return false;used[hit]=true}return true}
server.registerTool('share_icon',{title:'Share link for an icon',
  description:'Make a link that plays one icon with its sound in the browser and lets the receiver open a copy in the icon maker, without a licence. Works for icons made with make_icon (or any custom icon in the project) and for the free library icons. Paid library icons cannot be shared this way, because the link would hand out the paid drawing. The icon travels inside the link itself; nothing is uploaded. Needs a Magic Glyphs licence.',
  inputSchema:{name:z.string().describe('Icon name: one made with make_icon, or a free library icon')},annotations:{readOnlyHint:true}},
  async({name})=>{
    if(!paidOk())return err('Share links need a Magic Glyphs licence; they come with the icon maker in every paid plan. '+(Lic.current().reason||'')+'\nBuy: '+buy+'  Then: npx magic-glyphs login YOUR-KEY');
    if(!L.byName.has(name)&&L.known.has(name))return err('"'+name+'" is a paid library icon, so it cannot go in a public link. Show it with a GIF or video instead, or use it as code in the project.');
    const ic=L.byName.get(name);if(!ic)return err('No icon named "'+name+'" on this computer. Make one with make_icon first, or use a free library icon.');
    const refuse='"'+name+'" is a paid library icon, so it cannot go in a public link. Show it with a GIF or video instead (add_icons or the icon maker), or use it as code in the project.';
    if(!L.custom.has(name)&&!Lic.isFree(name))return err(refuse);
    if(L.custom.has(name)){const mine=drawingOf(ic),n0=strokeCount(ic),sig=n0>=2?shapeOf(ic):null;for(const[n,o]of L.byName){if(n===name||L.custom.has(n)||Lic.isFree(n)||!o.L)continue;if(drawingOf(o)===mine||(sig&&strokeCount(o)===n0&&sameShape(sig,shapeOf(o))))return err(refuse.replace('"'+name+'" is a paid library icon','"'+name+'" has the drawing of the paid library icon "'+n+'"'))}}
    const c=JSON.parse(JSON.stringify(ic));let dropped=false;delete c.t;delete c.c;
    if(c.S&&c.S.custom&&c.S.custom.src){delete c.S.custom;dropped=true;if(c.s==='custom')c.s='tap'}
    const packed='1.'+require('zlib').deflateRawSync(Buffer.from(JSON.stringify(c))).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    if(packed.length>6000)return err('"'+name+'" has too much detail to fit in a link ('+packed.length+' characters; the limit is 6000). Send the exported file instead (add_icons).');
    return text('Share link for "'+name+'":\nhttps://magicglyphs.com/share/#i='+packed+'\n\nAnyone with the link sees the icon play, hears it on tap, and can open a copy in the icon maker. Nothing was uploaded: the icon is inside the link.'+(dropped?'\nIts recorded sound is too large for a link, so the link plays a standard sound.':''))});

const ILLUS=()=>JSON.parse(fs.readFileSync(path.join(__dirname,'..','data','illustrations.json'),'utf8'));
const illusUse=n=>'<script type="module">import \'magic-glyphs/illustration\';</script>\n<magic-illustration src="/illustrations/'+n+'.svg" trigger="view"></magic-illustration>\nTriggers: view, tap, hover, load, manual. Add the sound attribute for sound. The file also works as a plain animated SVG in an <img>. Docs: https://magicglyphs.com/docs/illustrations/';
server.registerTool('list_illustrations',{title:'List illustrations',
  description:'The detailed animated illustrations that come with the paid plans (larger artwork than icons, e.g. botanical flowers for a hero or an empty state). Returns each name, its pack and what it shows. Use add_illustrations to download the files.',
  inputSchema:{},annotations:{readOnlyHint:true}},
  async()=>{const c=ILLUS();return text(c.illustrations.map(i=>i.n+'  ['+((c.packs.find(p=>p.slug===i.pack)||{}).title||i.pack)+']  '+i.title).join('\n')+'\n\n'+c.illustrations.length+' illustrations, included in every paid plan'+(paidOk()?'.':' ('+buy+').')+' Download with add_illustrations, then:\n'+illusUse(c.illustrations[0].n))});
server.registerTool('add_illustrations',{title:'Add illustrations to the project',
  description:'Download paid illustrations as animated SVG files into the project (default folder: illustrations/; for a website put them where static files are served, e.g. public/illustrations). Names come from list_illustrations. Needs a Magic Glyphs licence on a paid plan.',
  inputSchema:{names:z.array(z.string().regex(/^[a-z0-9-]{1,60}$/)).min(1).max(40).describe('Illustration names'),out:z.string().optional().describe('Folder to write the .svg files in, default "illustrations"')}},
  async({names,out})=>{
    const c=ILLUS(),bad=names.filter(n=>!c.illustrations.some(i=>i.n===n));if(bad.length)return err('No illustration called '+bad.join(', ')+'. Use list_illustrations.');
    const lic=Lic.current();if(!lic.ok)return err('Illustrations come with the paid plans. '+(lic.reason||'')+'\nBuy: '+buy+'  Then: npx magic-glyphs login YOUR-KEY');
    const api=(process.env.MAGIC_GLYPHS_API||(require('../package.json').magicGlyphs||{}).api||'').replace(/\/$/,'');if(!/^https?:\/\//.test(api))return err('No download server is configured.');
    let key=process.env.MAGIC_GLYPHS_KEY;if(!key){try{key=JSON.parse(fs.readFileSync(Lic.storeFile(),'utf8')).key}catch(e){return err('No licence key found on this computer. Run: npx magic-glyphs login YOUR-KEY')}}
    const dir=path.resolve(out||'illustrations'),wrote=[];
    for(const n of names){let r;try{r=await fetch(api+'/v1/illustrations/'+n+'.svg',{headers:{authorization:'Bearer '+key,'x-mg-device':Lic.deviceId()}})}catch(e){return err('The download server could not be reached. Check the connection and try again.'+(wrote.length?' Already written: '+wrote.join(', '):''))}
      if(!r.ok){let m='the server answered '+r.status;try{m=(await r.json()).error||m}catch(e){}return err('Could not download "'+n+'": '+m+(wrote.length?'\nAlready written: '+wrote.join(', '):''))}
      const svg=await r.text();if(!/data-mg-illustration/.test(svg))return err('The download for "'+n+'" was not an illustration file. Nothing was written for it.');
      fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,n+'.svg'),svg);wrote.push(path.relative(process.cwd(),path.join(dir,n+'.svg')))}
    return text('Wrote '+wrote.join(', ')+'.\n\nUse one:\n'+illusUse(names[0]))});

server.registerTool('migrate_icons',{title:'Switch from another icon set',
  description:'Move a project from Lucide, Heroicons, react-icons, Font Awesome, Material (MUI), Tabler, Phosphor, Feather, Radix or Iconoir to Magic Glyphs. Finds the icon imports, matches each icon to a Magic Glyphs icon, and rewrites React and Vue code to <MagicGlyph name="..." />. Give code (returns the rewritten code), a file, or a folder (scans the project). With write: true it changes the files; without, it only reports the plan. Icons with no good match are left as they are.',
  inputSchema:{code:z.string().max(500000).optional().describe('Source code of one file'),file:z.string().optional(),folder:z.string().optional().describe('Project folder to scan'),write:z.boolean().optional().describe('Change the files. Default false: report only')}},
  async({code,file,folder,write})=>{try{const G=require('../tools/migrate.js');
    const fmt=(c)=>c.map(x=>'  '+x.from+' → '+x.to+'  ('+x.how+(x.free?', free':', paid')+')').join('\n');
    const tail=(all)=>{const paid=[...new Set(all.filter(x=>!x.free).map(x=>x.to))];return(paid.length&&!paidOk()?'\n\nPaid icons used: '+paid.join(', ')+'. They need a licence ('+buy+'), or use search_icons for free alternatives.':'')+'\nInstall: npm install magic-glyphs'};
    if(code){const r=G.rewrite(L,code,file||'');if(!r.changes.length)return text('No imports from a supported icon set were found.');
      return text('Matched '+r.changes.length+' icon'+(r.changes.length>1?'s':'')+':\n'+fmt(r.changes)+(r.skipped.length?'\nLeft as they are (no good match): '+r.skipped.join(', '):'')+(r.dropped.length?'\nRemoved props with no Magic Glyphs equivalent: '+r.dropped.join(', ')+' (size, className, style, colour and title are kept or translated).':'')+tail(r.changes)+'\n\nRewritten code:\n'+r.code)}
    const list=file?[path.resolve(file)]:folder?projectFiles(path.resolve(folder)):null;if(!list)return err('Give code, file or folder.');
    const all=[],report=[];let changed=0;
    for(const f of list){const src=fs.readFileSync(f,'utf8');if(!G.scan(src).length)continue;const r=G.rewrite(L,src,f);if(!r.changes.length&&!r.skipped.length)continue;
      report.push(path.relative(process.cwd(),f)+': '+r.changes.length+' replaced'+(r.skipped.length?', kept '+r.skipped.join(', '):''));all.push(...r.changes);
      if(write&&r.code!==src){fs.writeFileSync(f,r.code);changed++}}
    if(!report.length)return text('No imports from a supported icon set were found in '+list.length+' file'+(list.length>1?'s':'')+'.');
    const uniq=[...new Map(all.map(x=>[x.from,x])).values()];
    return text((write?'Changed '+changed+' file'+(changed!==1?'s':'')+'.':'Plan only (run again with write: true to change the files).')+'\n'+report.join('\n')+'\n\nIcon matches:\n'+fmt(uniq)+tail(uniq)+(write?'\nRemove the old icon package from package.json when nothing else uses it.':''))}
    catch(e){return err(e.message)}});

server.registerTool('icons_for_ui',{title:'Icons and sounds for a whole screen',
  description:'Give a component, page or screen (code or a file) and get an icon and a sound for each button, link, menu item and labelled control, chosen for what it does (delete, send, checkout, sign out...). Use it to add icons to a page in one go.',
  inputSchema:{code:z.string().max(500000).optional(),file:z.string().optional()},annotations:{readOnlyHint:true}},
  async({code,file})=>{try{if(!code&&file)code=fs.readFileSync(path.resolve(file),'utf8');if(!code)return err('Give code or file.');
    const rows=require('../tools/suggest.js').forUi(L,code);if(!rows.length)return text('No buttons, links, menu items or labels were found.');
    return text(rows.map(r=>'"'+r.label+'" ('+r.kind+'): '+(r.icon?r.icon+(r.free?'':' [paid]')+(r.alternatives.length?' (or '+r.alternatives.join(', ')+')':''):'no icon match')+'  sound: '+r.sound+(r.soundWhy?' — '+r.soundWhy:'')).join('\n')+
      '\n\nUse: <magic-glyph name="cart" sound sound-name="pickup"></magic-glyph>, or in React <MagicGlyph name="cart" soundOptions={{ sound: \'pickup\' }} />. preview_icon shows how any of them move.'+(rows.some(r=>r.icon&&!r.free)&&!paidOk()?'\n[paid] icons need a licence: '+buy:''))}catch(e){return err(e.message)}});

server.registerTool('suggest_sounds',{title:'Suggest sounds for an action',
  description:'Sounds for what an interface does, e.g. "payment failed", "added to cart", "message sent", "toggle dark mode". Returns a few sounds with why each fits.',
  inputSchema:{purpose:z.string().max(120).describe('What happens, in a few words')},annotations:{readOnlyHint:true}},
  async({purpose})=>{const r=require('../tools/suggest.js').sounds(L,purpose);
    return text((r.purpose?'For "'+r.purpose+'":\n':'')+r.sounds.map(s=>'  '+s.sound+' — '+s.why+(s.extraPack?' (extra sound pack)':'')).join('\n')+'\n\nUse: sound-name="'+r.sounds[0].sound+'" on <magic-glyph>, or soundOptions={{ sound: \''+r.sounds[0].sound+'\' }} in React and Vue. Extra-pack sounds need: import pack from \'magic-glyphs/sounds\'; MagicGlyphs.sound.add(pack);')});

server.registerTool('add_icons',{title:'Add icon files to the project',
  description:'Write icon files into the project, in any format: react, vue, html, svg, lottie, json, gif, apng, webm, mp4, wav, spritesheet, and native: react-native, swiftui, compose, flutter, winui, maui, avalonia, qml, godot, unity, compose-multiplatform, rust. React and Vue come out in TypeScript when the project has a tsconfig.json. Use names from search_icons or icons made with make_icon.',
  inputSchema:{names:z.array(z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/,'An icon name: lowercase letters, digits and dashes')).min(1).max(200),format:z.enum(L.FORMATS),out:z.string().optional().describe('Folder to write to, e.g. "src/icons". Default "magic-glyphs"'),
    style:z.enum(L.STYLES).optional(),color:HEX.optional(),background:HEX.optional(),size:z.number().positive().max(2048).optional(),project:z.string().optional().describe('Project folder, default the current one')}},
  async({names,format,out,style,color,background,size,project})=>{
    const args=[path.join(__dirname,'..','cli','index.js'),'add',...names,'--format',format,'--out',out||'magic-glyphs'];
    if(style)args.push('--style',style);if(color)args.push('--color',color);if(background)args.push('--background',background);if(size)args.push('--size',String(size));
    const dirs=[...madeDirs,...(process.env.MAGIC_GLYPHS_CUSTOM||'').split(path.delimiter).filter(Boolean)];
    const r=require('child_process').spawnSync(process.execPath,args,{cwd:project?path.resolve(project):process.cwd(),encoding:'utf8',timeout:300000,env:Object.assign({},process.env,dirs.length?{MAGIC_GLYPHS_CUSTOM:dirs.join(path.delimiter)}:{})});
    const o=((r.stdout||'')+(r.stderr||'')).trim();return r.status===0?text(o||'Done.'):err(o||'The command failed.')});

server.registerTool('licence_status',{title:'Licence status',
  description:'Which Magic Glyphs plan this computer has, whether paid icons and the icon maker are available, and what to do if not. Use it when a paid icon will not load.',inputSchema:{},annotations:{readOnlyHint:true}},
  async()=>{const c=Lic.current(),full=fs.existsSync(L.fullFile());
    if(!c.ok)return text('No valid licence on this computer ('+c.reason+').\nFree: 120 icons, every motion and sound. Paid plans add every icon ('+L.total+') and the icon maker (make_icon).\nBuy: '+buy+'\nThen: npx magic-glyphs login YOUR-KEY (or set MAGIC_GLYPHS_KEY).');
    const p=c.payload||{},em=String(p.email||'').replace(/^(.).*(@.*)$/,'$1***$2');
    return text('Plan: '+(p.plan||'paid')+(p.seats?' ('+p.seats+' '+(p.seats>1?'people':'person')+')':'')+'\nLicensed to: '+em+(p.expires?'\nValid until: '+p.expires:'')+
      '\nIcons on this computer: '+L.byName.size+' of '+L.total+(full?'':'\nThe full set is not downloaded yet. Run: npx magic-glyphs sync')+'\nIcon maker (make_icon): available'+(L.custom.size?'\nYour own icons loaded: '+[...L.custom].join(', '):'')+
      '\nDevices and seats are managed at https://magicglyphs.com (the key\'s purchase email).')});

server.connect(new StdioServerTransport()).catch(e=>{process.stderr.write('magic-glyphs-mcp: '+e.message+'\n');process.exit(1)});
