// The extra sound pack: 548 designed sounds, including two curated collections, on top of the 100 built into the runtime.
// import MagicGlyphs from 'magic-glyphs'; import pack from 'magic-glyphs/sounds'; MagicGlyphs.sound.add(pack);
import type { GlyphSoundStep, GlyphSoundCollection } from './runtime';
declare const pack: { v: number; groups: Record<string, string[]>; sounds: Record<string, GlyphSoundStep[]>; collections: Record<string, GlyphSoundCollection> };
export default pack;
