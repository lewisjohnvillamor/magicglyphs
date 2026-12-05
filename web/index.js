/*! Magic Glyphs: the package entry for bundlers (magic-glyphs, magic-glyphs/react, magic-glyphs/vue share this one instance).
   Drawing and motion load now; the sound engine (audio.js) is a dynamic import, so bundlers put it in its own chunk and an app
   downloads it only when an icon first needs sound. Icons imported one by one carry their own sound; the table of all 100 built-in
   sounds loads only if a sound is asked for by name. To include engine and table up front: import 'magic-glyphs/audio'. */
var MG=require('./runtime-core.js');
// the engine alone; the table of built-in sounds is a further chunk, fetched only for a sound that no imported icon carries
if(!MG.loadAudio)MG.loadAudio=function(){return import('./audio-lean.js')};
if(!MG.loadSounds)MG.loadSounds=function(){return import('./audio-sounds.js')};
module.exports=MG;
