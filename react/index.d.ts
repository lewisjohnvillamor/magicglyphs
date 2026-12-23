import * as React from 'react';
export type GlyphVariant = 'outline' | 'solid' | 'duotone' | 'glass' | 'tile' | 'offset' | 'gradient' | 'neon' | 'dashed' | 'multicolor' | 'sticker' | 'sketch' | '3d' | 'clay' | 'glitch' | 'halftone' | 'hatched' | 'inline' | 'metallic' | 'holographic' | 'blueprint' | 'badge' | 'paper' | 'pixel' | 'isometric' | 'emboss' | 'chalk' | 'stamp';
/** Shape the icon's sound. Leave a field out to keep the icon's own setting. */
export interface GlyphSoundOptions {
  /** Use a different sound, by name (see sound.names()). */
  sound?: string;
  /** 0 to 2. Default 1. */
  volume?: number;
  /** Semitones, -12 to 12. Default 0. */
  pitch?: number;
  /** 0.5 to 2. Default 1. */
  speed?: number;
  /** -1 softer to 1 brighter. Default 0. */
  tone?: number;
  /** 0 centred to 1 follows the icon across the screen. Default 1. */
  pan?: number;
  /** 0 to 1. How much the sound follows the icon's own movement while it plays: sideways motion sweeps it left and right, rising motion brightens it. Default 1; 0 keeps it still. */
  move?: number;
  /** Milliseconds before the sound, or "auto" to line impact sounds up with the motion. */
  delay?: number | 'auto';
  /** Your own audio file instead of a named sound: a URL or a data: URI. */
  src?: string;
}
export type GlyphState = 'waiting' | 'working' | 'done' | 'failed' | 'queued' | 'pending' | 'running' | 'loading' | 'success' | 'complete' | 'error' | 'idle' | (string & {});
export interface MagicGlyphProps {
  name?: string;
  variant?: GlyphVariant;
  size?: number;
  /** When the animation plays. Default "hover". */
  trigger?: 'hover' | 'click' | 'load' | 'visible' | 'parent' | 'none';
  /** Accessible name. Leave out for decorative icons. */
  label?: string;
  /** Fill the icon to this level, 0 to 1 (or "62%"), for ratings, progress, charge or storage. A new value eases the fill. */
  value?: number | string;
  /** Which side the fill rises from. Default "bottom". */
  fillFrom?: 'bottom' | 'top' | 'left' | 'right';
  /** Keep the icon's outline, in its own colour, on top of the fill (set the fill's colour with --mg-fill). */
  fillOutline?: boolean;
  /** Line weight on the 24-unit grid, 1 to 2.5. Default 2 (or the page's --mg-stroke). */
  stroke?: number | string;
  /** Keep the line weight in pixels at any size, so a 16px and a 48px icon carry the same line. Needs a size in pixels. */
  absoluteStroke?: boolean;
  /** Size the icon to the text around it (1.25em) and pick a line weight for its font weight. A size or stroke you set still wins. */
  matchText?: boolean;
  /** Live state, on any icon: waiting is dashed and breathes, working runs a light along the icon's lines, done draws a tick, failed draws a cross and shakes. With sound: a quiet tick while working and a chime when done. */
  state?: GlyphState | null;
  /** Two-state icons: when true the icon shows its second state, with a short swap animation. */
  on?: boolean;
  /** The icon to show while on, such as "pause" for "play". */
  onName?: string;
  /** The style to show while on, such as "solid" for a liked heart. */
  onVariant?: 'outline' | 'solid' | 'duotone' | 'glass' | 'tile' | 'offset' | 'gradient' | 'neon' | 'dashed' | 'multicolor' | 'sticker' | 'sketch' | '3d' | 'clay' | 'glitch' | 'halftone' | 'hatched' | 'inline' | 'metallic' | 'holographic' | 'blueprint' | 'badge' | 'paper' | 'pixel' | 'isometric' | 'emboss' | 'chalk' | 'stamp';
  /** Play the icon's sound with its animation. Browsers allow audio only after the first click or key press. */
  sound?: boolean;
  soundOptions?: GlyphSoundOptions;
  className?: string;
  style?: React.CSSProperties;
  playerRef?: React.Ref<{ play(): void; value(v?: number | string): number | null }>;
}
export function MagicGlyph(props: MagicGlyphProps & { name: string }): React.ReactElement;
export function register(icons: unknown): void;
export const sound: import('../web/runtime').GlyphSound;
export interface SoundToggleProps {
  /** Sound on before the visitor chooses. Default false. */
  defaultOn?: boolean;
  size?: number;
  labelOn?: string;
  labelOff?: string;
  /** Show the label next to the speaker. */
  showLabel?: boolean;
  className?: string;
  style?: React.CSSProperties;
}
/** A speaker button visitors use to turn icon sounds on or off. Their choice is remembered in the browser. */
export function SoundToggle(props: SoundToggleProps): React.ReactElement;
