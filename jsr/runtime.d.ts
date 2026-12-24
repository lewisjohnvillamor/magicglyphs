/**
 * The Magic Glyphs runtime: draws, animates and plays animated icons with sound, and defines the `<magic-glyph>` element.
 * Import `./all` for the runtime with the 120 free icons registered.
 *
 * @example
 * ```ts
 * import MagicGlyphs from "jsr:@magicglyphs/magic-glyphs";
 * import icons from "jsr:@magicglyphs/magic-glyphs/free-icons";
 * MagicGlyphs.register(icons);
 * const svg = MagicGlyphs.svg("bell", { style: "duotone", size: 32 });
 * ```
 * @module
 */
/** The drawing style of an icon: thin lines, filled shapes, a tinted fill behind the lines, or frosted glass. */
export type GlyphStyle = 'outline' | 'solid' | 'duotone' | 'glass' | 'tile' | 'offset' | 'gradient' | 'neon' | 'dashed' | 'multicolor' | 'sticker' | 'sketch' | '3d' | 'clay' | 'glitch' | 'halftone' | 'hatched' | 'inline' | 'metallic' | 'holographic' | 'blueprint' | 'badge' | 'paper' | 'pixel' | 'isometric' | 'emboss' | 'chalk' | 'stamp';
/** An element made playable with MagicGlyphs.attach(). */
export interface GlyphPlayer {
  /** Play the icon's animation, and its sound when sound is on. */
  play(): void;
  /** Ease the fill to a new level, 0 to 1 (or "62%"), and return it; with no argument, return the current target. Only for icons drawn with a value. */
  value(v?: number | string): number | null;
}
/** Which side the fill rises from. Default "bottom". */
export type GlyphFillFrom = 'bottom' | 'top' | 'left' | 'right';
/** How one icon's sound plays. Every field is optional; leave one out to keep the icon's own setting. */
export interface GlyphSoundOptions {
  /** A sound name from sound.names(), in place of the icon's own sound. */
  sound?: string;
  /** 0 to 2. */
  volume?: number;
  /** Semitones, -12 to 12. */
  pitch?: number;
  /** 0.5 to 2. */
  speed?: number;
  /** -1 softer to 1 brighter. */
  tone?: number;
  /** 0 centred to 1 follows the icon on screen. */
  pan?: number;
  /** 0 to 1. How much the sound follows the icon's own movement while it plays: sideways motion sweeps it left and right, rising motion brightens it. Default 1; 0 keeps it still. */
  move?: number;
  /** 0 to 1. Spatial sound: places the sound in 3D around the listener (left and right, up and down, nearer as the icon grows) with the browser's HRTF panner; clearest on headphones. Default 1; 0 is plain stereo, as before 0.15. */
  space?: number;
  /** Where the sound comes from, [x, y], each from -1 to 1 (left to right, bottom to top), in place of the element's position on screen. For sound.play() and sound.icon(). */
  at?: [number, number];
  /** Milliseconds, or "auto". */
  delay?: number | 'auto';
  /** Play your own audio file instead: a URL or a data: URI (the sound-src attribute). */
  src?: string;
}
/** One layer of a designed sound: a tone ['t', hz, start s, length s, level 0-1, wave, end hz?] or filtered noise ['n', hz, end hz, start s, length s, level 0-1, focus?]. */
/** One curated set: 16 jobs (tap, success, error, message...), each with the name of the sound that does it. */
export interface GlyphSoundCollection { label: string; note: string; roles: Record<string, string> }
export type GlyphSoundStep = ['t', number, number, number, number, 'sine' | 'triangle' | 'square' | 'sawtooth', number?] | ['n', number, number, number, number, number, number?];
/** Your own sound: an audio file, or a design made of steps. */
export type GlyphCustomSound = { src: string } | { synth: GlyphSoundStep[] };
/** Sound for every icon: turn it on, play sounds, shape them, add your own. Available as MagicGlyphs.sound. */
export interface GlyphSound {
  /** Turn sound on or off for every icon. Off by default. */
  enable(on?: boolean): void;
  /** True when sound is on for every icon and the visitor has not muted it. */
  enabled(): boolean;
  /** Get or set the volume, 0 to 1. */
  volume(v?: number): number;
  /** Play a sound by name, optionally shaped. Needs a click or key press on the page first. */
  play(name: string, element?: Element | null, options?: GlyphSoundOptions): boolean;
  /** Play an icon's own sound with its settings. */
  icon(name: string, element?: Element | null, options?: GlyphSoundOptions): boolean;
  /** Settings for every use of an icon; null clears them. */
  set(name: string, options: GlyphSoundOptions | null): MagicGlyphsRuntime;
  /** The settings an icon would play with (on an element, if given). */
  get(name: string, element?: Element | null): Required<GlyphSoundOptions>;
  /** Change the defaults for every icon. */
  defaults(options?: GlyphSoundOptions): Required<GlyphSoundOptions>;
  /** Render a sound offline to an AudioBuffer, without needing a click. */
  render(name: string, options?: GlyphSoundOptions & { panTo?: number }, offlineContext?: unknown): Promise<AudioBuffer>;
  /** A built-in sound as an icon can carry it in its `q` field: [name, level, steps]. null for other names. */
  recipe(name: string): [string, number, number[][]] | null;
  /** Resolves once the sound engine is loaded. With the default entry it loads on demand (a dynamic import); with magic-glyphs/full it is already there. */
  ready(): Promise<void>;
  /** Every sound name: the built-in ones and any you defined. */
  names(): string[];
  /** The built-in sounds by family (interface, alerts, motion, impacts, nature, musical, game, machines), plus yours. */
  groups(): Record<string, string[]>;
  /** Curated matching sets from the extra pack: { soft: { label, note, roles: { success: 'soft-success', ... } }, ... }. Empty until the pack is added. */
  collections(): Record<string, GlyphSoundCollection>;
  /** Add a pack of sounds, such as the extra pack: import pack from 'magic-glyphs/sounds'. */
  add(pack: { groups?: Record<string, string[]>; sounds: Record<string, GlyphSoundStep[]>; collections?: Record<string, GlyphSoundCollection> }): MagicGlyphsRuntime;
  /** True for the 100 sounds built into the runtime. */
  builtIn(name: string): boolean;
  /** Add your own named sound; null removes it. Built-in names cannot be replaced. */
  define(name: string, sound: GlyphCustomSound | null): MagicGlyphsRuntime;
  /** Load an audio file ahead of its first play. */
  preload(src: string): Promise<void>;
  /** The steps a built-in or defined sound is made of, to start a design from. */
  steps(name: string): GlyphSoundStep[] | null;
  /** The cleaned copy of a custom sound, or null when it is not valid. */
  check(sound: unknown): GlyphCustomSound | null;
  /** True once the visitor has clicked or pressed a key, which browsers require before playing sound. */
  unlocked(): boolean;
  /** Turn sound on or off for every icon and remember the choice in this browser (a visitor's mute switch). */
  toggle(on?: boolean): boolean;
  /** Apply the visitor's remembered choice, or the default given. Returns whether sound is on. */
  remember(defaultOn?: boolean): boolean;
  /** True when the visitor has muted icon sounds. */
  muted(): boolean;
  /** Encode a rendered sound as a WAV file. */
  wav(buffer: AudioBuffer): ArrayBuffer;
}
/** The Magic Glyphs runtime: registers icon data, draws icons as SVG, plays them, and defines the <magic-glyph> element. */
export interface MagicGlyphsRuntime {
  /** Add icon data, from a generated component or magic-glyphs/icons.json. */
  register(icons: unknown): MagicGlyphsRuntime;
  /** SVG markup for an icon in its resting pose. */
  svg(name: string, options?: { style?: GlyphStyle; /** Live state: waiting, working, done or failed. */ state?: string | null; size?: number | string; title?: string; /** Fill the icon to this level, 0 to 1 or "62%". */ value?: number | string; /** Which side the fill rises from. */ from?: GlyphFillFrom; /** Line weight on the 24-unit grid, 1 to 2.5; default 2. */ stroke?: number | string; /** Keep that weight in pixels at any pixel size. */ absolute?: boolean; /** Sit on the text baseline like a letter. */ inline?: boolean; /** With value: draw the outline again on top of the fill. */ outline?: boolean }): string;
  /** The line weight that suits the text around an element, from its font weight (regular 1.5, bold 2.25). */
  textWeight(element: Element): number;
  /** The button, link or label around an element: what trigger="parent" listens to. */
  group(element: Element): Element | null;
  /** Two-state swap: call after putting new SVG markup in host, with the markup it held before. */
  swap(host: Element, before: string): void;
  /** Move and sound an icon drawn with svg(name, { state }): waiting, working, done or failed. Returns a function that stops it; call with null to stop. */
  live(host: Element, state: string | null, name?: string): () => void;
  /** The state names live() understands, and the state each one means. */
  states: Record<string, 'waiting' | 'working' | 'done' | 'failed'>;
  /** Make an element holding the icon's SVG playable. */
  attach(element: Element, name: string): GlyphPlayer;
  /** True when an icon with this name is registered. */
  has(name: string): boolean;
  /** The names of every registered icon. */
  names(): string[];
  /** Compact icon data (format "mg-c1", from magic-glyphs/icons.compact.json or the licence download with ?format=compact) back to { icons }. register() also accepts it directly. */
  unpack(data: unknown): { icons: Array<Record<string, unknown>> } | unknown;
  /** Sound for every icon: turn it on, play, shape and add sounds. */
  sound: GlyphSound;
  /** Other helpers the runtime exposes, such as state() and transform(), used by the framework components. */
  [key: string]: unknown;
}
/** The Magic Glyphs runtime. In a page it also defines the <magic-glyph> and <magic-glyphs-sound-toggle> elements. */
declare const MagicGlyphs: MagicGlyphsRuntime;
export default MagicGlyphs;
