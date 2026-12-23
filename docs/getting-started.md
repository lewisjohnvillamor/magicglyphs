# Getting started

## Install

```bash
npm install magic-glyphs
```

The package includes 1,500 free icons and works straight away. If you bought the full set, log in once per computer with the licence key from your purchase email:

```bash
npx magic-glyphs login XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX
```

That checks your purchase and downloads every icon to your computer. After that, `add`, `bundle`, `static` and the MCP server can use all of them. On a build server, set the `MAGIC_GLYPHS_KEY` variable to the `MG1...` key that `npx magic-glyphs licence --show-key` prints, then run `npx magic-glyphs sync`.

Pick the row that matches your project.

| Your project | Install | Then read |
|---|---|---|
| A plain HTML page | `npx magic-glyphs bundle --out magic-glyphs.js`, then load that file | [Web](web.md) |
| Angular, Svelte, Astro, Alpine, htmx | `npm install magic-glyphs` | [Web](web.md) |
| React or Next.js | `npm install magic-glyphs` | [React and Vue](react-vue.md) |
| Vue or Nuxt | `npm install magic-glyphs` | [React and Vue](react-vue.md) |
| WordPress | Upload [magic-glyphs-wordpress.zip](https://magicglyphs.com/downloads/magic-glyphs-wordpress.zip) as a plugin | [Web](web.md#wordpress) |
| Shopify | Add one asset and one snippet to the theme | [Web](web.md#shopify) |
| iOS, macOS, Android, Windows, Flutter | `npx magic-glyphs add ... --format lottie` | [Native](native-lottie.md) |
| You only want SVG files | `npx magic-glyphs add ... --format svg` | [CLI](cli.md) |

## Two ways to ship icons on the web

1. **One script.** `npx magic-glyphs bundle --out public/magic-glyphs.js` writes the runtime plus every icon you are licensed for (name icons after `bundle` to include only those). The `magic-glyphs.all.js` inside the package holds the free set only. Good for prototypes, CMS sites and internal tools.
2. **Only what you use.** Load the 7 KB runtime and register the icons you need. The CLI writes these files for you:

```bash
npx magic-glyphs add heart bell cart --format react --out src/icons
```

## What loads, and when

The package splits into a small core and a sound engine, so a page downloads only what it uses.

| Entry | What it is | Gzipped |
|---|---|---|
| `magic-glyphs` (and `/react`, `/vue`) | The core: drawing, springs, the web component. The sound engine is a dynamic import, so bundlers make it its own chunk, loaded when an icon first needs sound. | about 7 KB |
| `magic-glyphs/audio-lean` | The sound engine alone: what the default entry loads on demand. Icons imported one by one (`magic-glyphs/icons/heart`, or files written by the CLI) carry their own sound, so nothing else is needed. | about 6 KB |
| `magic-glyphs/audio-sounds` | The table of all 100 built-in sounds. Fetched by itself the first time a sound is asked for by name (`sound.play('chime')`, `sound-name`, or icons registered in bulk). | about 3 KB |
| `magic-glyphs/audio` | Engine and table together. Import it to include sound up front instead of on demand. | about 9 KB |
| `magic-glyphs/full` | Core, sound engine and table in one file, as before. | about 15 KB |
| `web/magic-glyphs.core.all.min.js` | For a script tag: the core with the free icons. It fetches `audio.min.js` from the same folder when a page uses sound (or set `window.MG_AUDIO_SRC`). | |

Sound works the same either way: settings you make before the engine arrives (`sound.set`, `sound.volume`, `sound.enable`) are kept and applied when it loads, and the engine is fetched when the browser is idle or on the visitor's first click, before any sound can play. To wait for it in your own code, use `await MagicGlyphs.sound.ready()`.

**Compact data.** `magic-glyphs/icons.compact.json` holds the free icons in a compact form, about a third smaller than plain JSON. `register()` reads either form, and every keyframe and spring value is the same, so icons move exactly as before.

**Faster pages.** All icons share one animation loop that runs only while something moves; an icon that never plays is never set up for motion, and icons scrolled out of view are not redrawn. Solid icons cut their details as real holes; if your page sets `--mg-bg` on the root, details are painted in that colour instead, which is cheaper when many solid icons move at once.

## Finding an icon

```bash
npx magic-glyphs search shopping cart
npx magic-glyphs list --category arrows
```

Or browse the sampler page.
