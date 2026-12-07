# Theming

## Styles

Every icon comes in 28 styles. All of them animate the same way, with the same sound.

| Style | Look |
|---|---|
| `outline` | 1.75-unit strokes, no fill |
| `solid` | Filled shapes, inner details cut out |
| `duotone` | Outline plus a tinted fill in a second colour |
| `glass` | Outline plus a diagonal gradient fill |
| `tile` | The icon on a rounded square, like a settings row or an app icon |
| `offset` | A fill set off from the outline, like a print slightly out of register |
| `gradient` | Lines and a light fill running from the icon colour to the second colour |
| `neon` | A glowing line with a thin white highlight, best on dark backgrounds |
| `dashed` | Dashed lines, for drafts, offline or pending states |
| `multicolor` | Each shape filled from a four-colour palette, outlined in the icon colour |
| `sticker` | A thick white edge and a soft shadow |
| `sketch` | Two slightly wobbly pen lines, like a marker drawing |
| `3d` | The icon stands out from the page |
| `clay` | Soft and rounded, lit from the top left |
| `glitch` | Red and cyan copies split off to the sides |
| `halftone` | Outline with a fill of printed dots |
| `hatched` | Outline with a fill of diagonal pen lines |
| `inline` | A double line with a thin gap down the middle |
| `metallic` | Polished bands of the icon colour; pick gold, silver or chrome with `color` |
| `holographic` | A rainbow sheen that stays put while the shape moves through it |
| `blueprint` | White lines on a blue tile with a faint grid |
| `badge` | The icon on a circle |
| `paper` | Two paper layers with soft shadows |
| `pixel` | Snapped to a 16-dot grid, like 8-bit art |
| `isometric` | Lying on the page, seen from above at an angle |
| `emboss` | Raised out of the page |
| `chalk` | A grainy, chalky line |
| `stamp` | A slightly turned rubber stamp with worn ink |

The newer styles, from `tile` on, are drawn by the web runtime: the `<magic-glyph>` element, React, Vue and `MagicGlyphs.svg()`. Exported files (the CLI, native apps, Lottie, images and video) offer the first four.

## On the web: CSS

```css
magic-glyph {
  color: #2747f5;                    /* main colour: strokes and solid fills */
  --mg-secondary: #f5b83d;           /* duotone and glass fill */
  --mg-secondary-opacity: .35;       /* duotone fill strength, default .18 (offset .35) */
}
.dark magic-glyph { color: #e8ecf4; }
```

Because these are ordinary CSS properties they inherit, so setting them on a container themes every icon inside it.

Some of the newer styles have their own colours:

| Property | Style | Default |
|---|---|---|
| `--mg-secondary` | `duotone`, `glass`, `offset`, `gradient` (where the gradient ends) | the icon colour (`gradient`: violet) |
| `--mg-tile`, `--mg-tile-opacity` | `tile`, `badge` | the icon colour at .14 |
| `--mg-blueprint` | `blueprint` | blue |
| `--mg-sticker` | `sticker` | white |
| `--mg-c1` to `--mg-c4` | `multicolor` | a tint of the icon colour, yellow, pink, blue |

## Line weight

```css
magic-glyph { --mg-stroke: 1.5; }    /* every icon inside: 1.75 by default, 1 to 2.5 */
```

```html
<magic-glyph name="heart" stroke="1.25"></magic-glyph>
<magic-glyph name="heart" size="48" stroke="1.75" absolute-stroke></magic-glyph>
```

A `stroke` on the icon wins over `--mg-stroke`. `absolute-stroke` keeps the line the same thickness in pixels whatever the size (it needs a size in pixels), which is what makes a small icon match body text and a large one match a heading. As a guide: 1.25 to 1.5 beside light or regular text, 1.75 beside medium, 2 to 2.25 beside bold. Detailed icons (small text, grids) start to close up above 2, so keep the heaviest weights for simple icons.

In exported files and native apps the weight is set when the file is made: `npx magic-glyphs add heart --format swiftui --stroke 1.25` (any format). The packages with a live control take it as a property: `stroke` in Flutter, `Stroke` in Avalonia, **Line Weight** in Godot and `Style::outline().stroke(1.25)` in Rust.

**Solid icons on any surface:** their inner details are real holes, so the background shows through on dark, coloured and gradient surfaces. To paint the holes a colour instead, set `--mg-bg`.

## In exported files

SVG and Lottie exports take colours as options instead:

```bash
npx magic-glyphs add heart --format svg    --style duotone --color "#2747f5" --secondary "#f5b83d"
npx magic-glyphs add heart --format lottie --style solid   --color "#2747f5" --background "#10141c"
```

SVG exports default to `currentColor`, so an inlined SVG still follows the text colour.
