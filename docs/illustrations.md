# Illustrations

Illustrations are detailed, animated drawings: a flower with a few hundred separate shapes that opens when it comes into view. They are larger than icons and are used one at a time, as the picture on an empty state, a hero or a card.

Illustrations come with every paid plan (Personal, Team and Business). They are not part of the free icons or the Starter pack.

## Botanical flowers

The first pack has 12: anemone, camellia, cherry blossom, cosmos, daffodil, dahlia, hibiscus, lavender, lotus, poppy, sunflower and tulip. Each has a clear background, and every petal, leaf and stem is its own shape, so the file opens and edits in Figma, Illustrator or Inkscape.

## Download

```sh
npx magic-glyphs illustrations            # list them
npx magic-glyphs illustrations add lotus  # writes illustrations/lotus.svg
npx magic-glyphs illustrations add --all --out public/illustrations
```

You need to be logged in with a paid key (`magic-glyphs login YOUR-KEY`).

## Use as a plain SVG

Each file animates by itself. In an `<img>` or as a background it plays once when the page loads, then sways gently:

```html
<img src="/illustrations/lotus.svg" alt="Pink lotus in bloom" width="320">
```

People who ask their device for less motion see the open flower, still.

## Use with triggers and sound

The `<magic-illustration>` element holds the drawing closed until you want it, then plays it:

```html
<script type="module">import 'magic-glyphs/illustration';</script>

<magic-illustration src="/illustrations/lotus.svg"></magic-illustration>
<magic-illustration src="/illustrations/dahlia.svg" trigger="tap" sound="glow"></magic-illustration>
```

| Attribute | Values | Default |
|---|---|---|
| `src` | the SVG file | required |
| `trigger` | `view` (when it scrolls into sight), `tap`, `hover`, `load`, `manual` | `view` |
| `sound` | a Magic Glyphs sound name; needs the icon runtime on the page | none |

Set the size with CSS (`width`); the default is 240px wide.

| Method | What it does |
|---|---|
| `play()` | plays from the start |
| `reset()` | returns to the first frame and holds it |

Events: `load`, `play`, `end` (the opening has finished) and `error`.

The element fetches only the file in `src`. Scripts, event handlers and outside links in the file are removed before it is shown.

## Licence

Illustrations are covered by the same licence as the paid icons: use them in your own products and client work; do not resell or redistribute the files themselves.
