# Theming

## The four styles

| Style | Look |
|---|---|
| `outline` | 1.75-unit strokes, no fill |
| `solid` | Filled shapes, inner details knocked out in the background colour |
| `duotone` | Outline plus a tinted fill in a second colour |
| `glass` | Outline plus a diagonal gradient fill |

## On the web: CSS

```css
magic-glyph {
  color: #2747f5;                    /* main colour: strokes and solid fills */
  --mg-secondary: #f5b83d;           /* duotone and glass fill */
  --mg-secondary-opacity: .35;       /* duotone fill strength, default .18 */
  --mg-bg: #ffffff;                  /* colour knocked out of solid icons: set it to the surface behind the icon */
}
.dark magic-glyph { color: #e8ecf4; --mg-bg: #10141c; }
```

Because these are ordinary CSS properties they inherit, so setting them on a container themes every icon inside it.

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

**Solid icons on coloured surfaces:** set `--mg-bg` to the surface colour, otherwise the knocked-out details show as white.

## In exported files

SVG and Lottie exports take colours as options instead:

```bash
npx magic-glyphs add heart --format svg    --style duotone --color "#2747f5" --secondary "#f5b83d"
npx magic-glyphs add heart --format lottie --style solid   --color "#2747f5" --background "#10141c"
```

SVG exports default to `currentColor`, so an inlined SVG still follows the text colour.
