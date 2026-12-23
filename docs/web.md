# Web: the `<magic-glyph>` element

> `magic-glyphs.all.js` inside the package contains 120 everyday icons. The other free icons load one by one: `import 'magic-glyphs/icons/NAME'`. If you have a licence, run `npx magic-glyphs bundle --out magic-glyphs.js` to build the same kind of file with every icon you are licensed for (or name only the icons you need), and load that file instead.

One script defines a custom element that works in any HTML, with or without a framework.

```html
<script src="magic-glyphs.all.js" defer></script>
<magic-glyph name="heart"></magic-glyph>
```

## Attributes

| Attribute | Values | Default |
|---|---|---|
| `name` | Any icon name | required |
| `variant` | `outline`, `solid`, `duotone`, `glass`, `tile`, `offset`, `gradient`, `neon`, `dashed`, `multicolor`, `sticker`, `sketch`, `3d`, `clay`, `glitch`, `halftone`, `hatched`, `inline`, `metallic`, `holographic`, `blueprint`, `badge`, `paper`, `pixel`, `isometric`, `emboss`, `chalk`, `stamp` ([what each looks like](theming.md#styles)) | `outline` |
| `size` | Pixels | `24` |
| `trigger` | `hover`, `click`, `load`, `visible`, `parent`, `none` | `hover` |
| `match-text` | sizes the icon to the text around it and picks a line weight for its font weight | off |
| `on`, `on-name`, `on-variant`, `toggle` | two-state icons, see below | off |
| `states`, `state`, `loop`, `hold`, `enter`, `exit`, `hide` | programmable icons, see below | off |
| `label` | Text for screen readers. Leave it off for decorative icons. | none |

`hover` also plays on keyboard focus and on tap. `visible` plays once when the icon scrolls into view.

## Beside text

```html
<p>Saved <magic-glyph name="check" match-text></magic-glyph> to your library</p>
<button><magic-glyph name="heart" match-text trigger="parent"></magic-glyph> Like</button>
```

`match-text` makes the icon read the text around it: it is 1.25em tall, sits on the baseline, and takes a line weight that suits the font weight (1.5 beside regular text, 1.75 beside medium, 2.25 beside bold). A `size` or `stroke` you write on the icon still wins. The weight is read when the icon is drawn.

`trigger="parent"` plays the icon when the button, link or label around it is hovered or focused, not only the icon itself. Mark any other wrapper with `data-glyph-group` to use that instead. In React and Vue the props are `matchText` and `trigger="parent"`.

## Two-state icons

```html
<magic-glyph name="play" on-name="pause" toggle label="Play"></magic-glyph>
<magic-glyph name="heart" on-variant="solid" toggle label="Like"></magic-glyph>
```

`on` switches the icon to its second state: another icon (`on-name`), another style (`on-variant`), or both. The old drawing spins out, the new one springs in and plays its own motion and sound. With `toggle` the icon is a button: a click, Enter or Space flips it, it sends a `change` event (`event.detail.on`), and screen readers hear it as pressed or not. Without `toggle`, set `on` yourself (`el.on = true`).

```jsx
<MagicGlyph name="play" onName="pause" on={playing} />
<MagicGlyph name="heart" onVariant="solid" on={liked} />
```

People who turn on reduced motion get the change without the animation.

## Programmable icons

One element can move through named states, keep playing while something loads, and fill while it is held.

### States

```html
<magic-glyph id="save" name="upload"
  states="idle:upload, loading:refresh, done:circle-check@solid, error:circle-x"
  state="idle" loop="loading"></magic-glyph>

<script>
  save.state = 'loading';                      // spins until the state changes
  upload().then(() => save.state = 'done', () => save.state = 'error');
</script>
```

`states` names an icon for each state, with an optional style after `@`. Changing `state` (the attribute or the property) spins the old drawing out, springs the new one in and plays its motion and sound. A state whose icon is not loaded keeps the `name` icon.

### Loop

`loop` plays the motion again and again until you remove it; the sound plays once. `loop="loading"` loops only in that state (list several with spaces). `loop-gap` sets the time between plays in milliseconds (1100 by default).

```html
<magic-glyph name="refresh" loop></magic-glyph>
```

### Hold to fill

```html
<magic-glyph id="del" name="trash" hold="800" label="Hold to delete"></magic-glyph>
<script>
  del.addEventListener('hold', () => { removeItem(); });
</script>
```

While the pointer, Space or Enter is held down the icon fills. When it is full it sends `hold`, plays, and gets a `held` attribute; letting go early empties it and sends `holdcancel`. Remove `held` to reset it. The number is the time in milliseconds (800 by default). The icon becomes a focusable button, so give it a `label`.

### Enter and exit

```html
<magic-glyph id="tick" name="check" enter="pop" exit="fade" hide></magic-glyph>
<script>
  tick.show();   // pops in, then plays its motion and sound
  tick.hide();   // fades out, and keeps its place in the layout
</script>
```

`enter` plays when the icon first appears and each time it is shown again; `exit` plays when it is hidden (it uses the `enter` effect backwards if you leave it out). The effects are `fade`, `pop`, `rise`, `drop` and `spin`. The `hide` attribute does the same as `hide()` and `show()`, so a framework can bind it to a condition. `enter-ms` and `exit-ms` set the time in milliseconds (220 by default).

The icon is an ordinary element, so your own CSS and Tailwind classes work on it too: it takes the text colour (`text-blue-500`), and `opacity-0`, `transition-opacity` or your own keyframes apply to it like any other element.

### Events

| Event | When | `event.detail` |
|---|---|---|
| `motionend` | a motion has settled | `{ name }` |
| `statechange` | `state` changed | `{ state, from }` |
| `enterend`, `exitend` | an enter or exit effect finished | |
| `hold` | a hold reached the end | |
| `holdcancel` | a hold was released early | |
| `change` | a `toggle` icon was flipped | `{ on }` |

All of them bubble. People who turn on reduced motion still get the state changes, the fill and the events, without the movement.

In React 19 and Vue you can use the `<magic-glyph>` element directly for these; the `MagicGlyph` components do not take `states`, `loop` or `hold` yet.

## Playing from script

```js
document.querySelector('magic-glyph').play();
```

A common pattern is to animate the icon when its button is hovered:

```html
<button onmouseenter="this.querySelector('magic-glyph').play()">
  <magic-glyph name="trash" trigger="none"></magic-glyph> Delete
</button>
```

## Colour

Icons take the text colour. See [Theming](theming.md).

## Accessibility

- Motion is skipped when the visitor's system asks for reduced motion.
- Without `label` the icon is hidden from screen readers. Add `label` when the icon is the only content of a button or link.

## Loading only some icons

```html
<script src="runtime.js"></script>
<script>
  fetch('my-icons.json').then(r => r.json()).then(icons => MagicGlyphs.register(icons));
</script>
```

Make `my-icons.json` with `npx magic-glyphs add heart bell --format json` and combine the files into one array.
Icons already on the page draw themselves as soon as their data is registered.

## Angular

1. `npm install magic-glyphs`
2. In `angular.json`, add `"node_modules/magic-glyphs/web/magic-glyphs.all.js"` to the build `scripts` array.
3. Add `schemas: [CUSTOM_ELEMENTS_SCHEMA]` to the component (or module) that uses the tag.
4. Use `<magic-glyph name="heart" [attr.variant]="variant"></magic-glyph>` in templates.

## WordPress

1. Download [magic-glyphs-wordpress.zip](https://magicglyphs.com/downloads/magic-glyphs-wordpress.zip) and upload it in **Plugins → Add New → Upload Plugin** (or copy the `wordpress/magic-glyphs` folder from the [GitHub repository](https://github.com/lewisjohnvillamor/magicglyphs) into `wp-content/plugins/`), then activate **Magic Glyphs**.
2. Use the shortcode anywhere shortcodes work:

```
[magic_glyph name="heart" variant="duotone" size="32" trigger="hover" label="Like"]
```

The script loads only on pages that use the shortcode. The plugin also allows the `<magic-glyph>` tag in Custom HTML blocks.

## Shopify

1. Upload `web/magic-glyphs.all.js` to the theme's **assets**.
2. Save `shopify/magic-glyph.liquid` as `snippets/magic-glyph.liquid`.
3. Render it in any template or section:

```liquid
{% render 'magic-glyph', name: 'cart', variant: 'duotone', size: 28, label: 'Cart' %}
```

## Sound

Every icon has a short synthesized sound that matches its motion. Sound is off unless you ask for it.

```html
<!-- one icon -->
<magic-glyph name="bell" sound></magic-glyph>

<!-- or every icon on the page -->
<script>MagicGlyphs.sound.enable(true); MagicGlyphs.sound.volume(0.4);</script>
```

- **Position:** the sound is placed left or right in stereo according to where the icon sits on screen.
- **First interaction:** browsers block audio until the visitor clicks or presses a key, so hover sounds start after that.
- **React and Vue:** pass the `sound` prop, or import `sound` and call `sound.enable(true)`.
- **Shape it:** change the sound, volume, pitch, speed, tone, stereo and timing per icon. See the Sound page.
- **Be considerate:** give visitors a mute control if you turn sound on for a whole page.
