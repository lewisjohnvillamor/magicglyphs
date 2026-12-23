import type { DefineComponent } from 'vue';
export type GlyphVariant = 'outline' | 'solid' | 'duotone' | 'glass' | 'tile' | 'offset' | 'gradient' | 'neon' | 'dashed' | 'multicolor' | 'sticker' | 'sketch' | '3d' | 'clay' | 'glitch' | 'halftone' | 'hatched' | 'inline' | 'metallic' | 'holographic' | 'blueprint' | 'badge' | 'paper' | 'pixel' | 'isometric' | 'emboss' | 'chalk' | 'stamp';
export interface MagicGlyphProps {
  name: string;
  variant?: GlyphVariant;
  size?: number | string;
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
  /** Line weight on the 24-unit grid, 1 to 2.5. Default 1.75 (or the page's --mg-stroke). */
  stroke?: number | string;
  /** Keep the line weight in pixels at any size, so a 16px and a 48px icon carry the same line. Needs a size in pixels. */
  absoluteStroke?: boolean;
  /** Size the icon to the text around it (1.25em) and pick a line weight for its font weight. A size or stroke you set still wins. */
  matchText?: boolean;
  /** Two-state icons: when true the icon shows its second state, with a short swap animation. */
  on?: boolean;
  /** The icon to show while on, such as "pause" for "play". */
  onName?: string;
  /** The style to show while on, such as "solid" for a liked heart. */
  /** Live state, on any icon: waiting, working, done or failed (loading, success and error work too). */
  state?: string | null;
  onVariant?: 'outline' | 'solid' | 'duotone' | 'glass' | 'tile' | 'offset' | 'gradient' | 'neon' | 'dashed' | 'multicolor' | 'sticker' | 'sketch' | '3d' | 'clay' | 'glitch' | 'halftone' | 'hatched' | 'inline' | 'metallic' | 'holographic' | 'blueprint' | 'badge' | 'paper' | 'pixel' | 'isometric' | 'emboss' | 'chalk' | 'stamp';
  /** Play the icon's sound with its animation. */
  sound?: boolean;
  /** Shape the sound: { sound, volume, pitch, speed, tone, pan, delay, src }. */
  soundOptions?: { sound?: string; volume?: number; pitch?: number; speed?: number; tone?: number; pan?: number; delay?: number | 'auto'; src?: string };
}
export const MagicGlyph: DefineComponent<MagicGlyphProps>;
export function register(icons: unknown): void;
export const sound: import('../web/runtime').GlyphSound;
/** A speaker button visitors use to turn icon sounds on or off. Their choice is remembered in the browser. */
export const SoundToggle: DefineComponent<{ defaultOn?: boolean; size?: number | string; labelOn?: string; labelOff?: string; showLabel?: boolean }>;
