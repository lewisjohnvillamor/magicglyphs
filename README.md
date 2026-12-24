# Magic Glyphs: animated icons with sound

[![npm](https://img.shields.io/npm/v/magic-glyphs?logo=npm&label=npm)](https://www.npmjs.com/package/magic-glyphs) [![crates.io](https://img.shields.io/crates/v/magic-glyphs?logo=rust&label=crates.io)](https://crates.io/crates/magic-glyphs) [![JSR](https://jsr.io/badges/@magicglyphs/magic-glyphs)](https://jsr.io/@magicglyphs/magic-glyphs) [![NuGet](https://img.shields.io/nuget/v/MagicGlyphs.Avalonia?logo=nuget&label=NuGet)](https://www.nuget.org/packages/MagicGlyphs.Avalonia) [![MCP Registry](https://img.shields.io/badge/MCP_Registry-listed-000000?logo=modelcontextprotocol)](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.lewisjohnvillamor/magic-glyphs) [![GitHub stars](https://img.shields.io/github/stars/lewisjohnvillamor/magicglyphs?style=social)](https://github.com/lewisjohnvillamor/magicglyphs/stargazers) [![VS Code Marketplace](https://img.shields.io/badge/VS_Code-extension-007ACC?logo=visualstudiocode&logoColor=white)](https://marketplace.visualstudio.com/items?itemName=lewisjohnvillamor.magic-glyphs) [![Framer](https://img.shields.io/badge/Framer-plugin-0055FF?logo=framer&logoColor=white)](https://www.framer.com/marketplace/plugins/magic-glyphs/) [![Magic Glyphs — listed on Serverdex](https://serverdex.io/brand/badge.svg)](https://serverdex.io/server/io-github-lewisjohnvillamor-magic-glyphs?utm_source=badge)

**Animated icons with sound, for the web, mobile, desktop, games and design tools.** Every icon has its own spring animation and a short sound you can shape, in 28 styles, from outline, solid, duotone and glass to neon, sticker, pixel, metallic and holographic. It includes an icon maker for your own artwork, a command line tool, and an MCP server so coding assistants can insert icons for you.

> If Magic Glyphs saves you time, please [star it on GitHub](https://github.com/lewisjohnvillamor/magicglyphs). Stars help other developers find it.

![Magic Glyphs: animated icons with sound, plus a maker for your own](https://magicglyphs.com/cover.png)

**[Live demo, docs and free icon browser →](https://magicglyphs.com)**

- **1,500 free icons** in this package under the MIT licence, for personal and commercial use. No sign-up.
- **12,300+ icons** in the full library with a licence key: interface, arrows, files, commerce, devices, media, food, nature, people, travel and flags.
- **Live states with sound:** `<magic-glyph name="terminal" state="working" sound>` shows waiting, working, done or failed on any icon, with a quiet tick while it works and a chime when it is done. The same `state` prop works in React and Vue.
- **Sound collections:** 16 matching sounds for a whole app, from tap to success. Soft and Minimal are free, eight more come with a licence. `npx magic-glyphs sounds` saves any of them as WAV or MP3. ([docs](https://magicglyphs.com/docs/sound/))
- **Tiny:** about 12 KB compressed for the code that draws and animates every icon (the sound engine, about 6 KB, loads only when a page uses sound), about 0.2 KB per icon (import single icons: `magic-glyphs/icons/heart`), and no browser dependencies.
- **Animated GIF, APNG, MP4 and WebM** for places that cannot run code: `--format gif`, video with the sound baked in.
- **Accessible:** respects reduced motion, takes an accessible label, and sound is easy to mute.

## Works with

**Web:** [![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://magicglyphs.com/docs/react-vue/) [![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)](https://magicglyphs.com/docs/react-vue/) [![Vue](https://img.shields.io/badge/Vue-4FC08D?logo=vuedotjs&logoColor=white)](https://magicglyphs.com/docs/react-vue/) [![Nuxt](https://img.shields.io/badge/Nuxt-00DC82?logo=nuxt&logoColor=white)](https://magicglyphs.com/docs/react-vue/) [![Svelte](https://img.shields.io/badge/Svelte-FF3E00?logo=svelte&logoColor=white)](https://magicglyphs.com/docs/frameworks/) [![Astro](https://img.shields.io/badge/Astro-BC52EE?logo=astro&logoColor=white)](https://magicglyphs.com/docs/frameworks/) [![Angular](https://img.shields.io/badge/Angular-DD0031?logo=angular&logoColor=white)](https://magicglyphs.com/docs/frameworks/) [![Solid](https://img.shields.io/badge/Solid-2C4F7C?logo=solid&logoColor=white)](https://magicglyphs.com/docs/frameworks/) [![shadcn](https://img.shields.io/badge/shadcn-000000?logo=shadcnui&logoColor=white)](https://magicglyphs.com/docs/shadcn/) [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)](https://magicglyphs.com/docs/theming/) [![HTML](https://img.shields.io/badge/HTML-E34F26?logo=html5&logoColor=white)](https://magicglyphs.com/docs/web/) [![WordPress](https://img.shields.io/badge/WordPress-21759B?logo=wordpress&logoColor=white)](https://magicglyphs.com/docs/web/#wordpress) [![Shopify](https://img.shields.io/badge/Shopify-7AB55C?logo=shopify&logoColor=white)](https://magicglyphs.com/docs/web/#shopify) [![Webflow](https://img.shields.io/badge/Webflow-146EF5?logo=webflow&logoColor=white)](https://magicglyphs.com/docs/site-builders/) [![Framer](https://img.shields.io/badge/Framer-0055FF?logo=framer&logoColor=white)](https://magicglyphs.com/docs/site-builders/)

**Mobile and desktop:** [![React Native](https://img.shields.io/badge/React_Native-20232A?logo=react&logoColor=61DAFB)](https://magicglyphs.com/docs/react-native/) [![SwiftUI](https://img.shields.io/badge/SwiftUI-F05138?logo=swift&logoColor=white)](https://magicglyphs.com/docs/swiftui/) [![Jetpack Compose](https://img.shields.io/badge/Jetpack_Compose-4285F4?logo=jetpackcompose&logoColor=white)](https://magicglyphs.com/docs/jetpack-compose/) [![Compose Multiplatform](https://img.shields.io/badge/Compose_Multiplatform-7F52FF?logo=kotlin&logoColor=white)](https://magicglyphs.com/docs/jetpack-compose/) [![Flutter](https://img.shields.io/badge/Flutter-02569B?logo=flutter&logoColor=white)](https://magicglyphs.com/docs/flutter/) [![Windows (WinUI)](https://img.shields.io/badge/Windows_%28WinUI%29-0078D4)](https://magicglyphs.com/docs/windows/) [![.NET MAUI](https://img.shields.io/badge/.NET_MAUI-512BD4?logo=dotnet&logoColor=white)](https://magicglyphs.com/docs/maui/) [![Avalonia](https://img.shields.io/badge/Avalonia-8B44AC)](https://magicglyphs.com/docs/avalonia/) [![Qt](https://img.shields.io/badge/Qt-41CD52?logo=qt&logoColor=white)](https://magicglyphs.com/docs/qt/) [![Tauri](https://img.shields.io/badge/Tauri-24C8DB?logo=tauri&logoColor=white)](https://magicglyphs.com/docs/tauri-rust/) [![Rust](https://img.shields.io/badge/Rust-000000?logo=rust&logoColor=white)](https://magicglyphs.com/docs/rust/)

**Games, design and more:** [![Godot](https://img.shields.io/badge/Godot-478CBF)](https://magicglyphs.com/docs/godot/) [![Unity](https://img.shields.io/badge/Unity-000000?logo=unity&logoColor=white)](https://magicglyphs.com/docs/unity/) [![Figma](https://img.shields.io/badge/Figma-F24E1E?logo=figma&logoColor=white)](https://magicglyphs.com/docs/figma/) [![Framer](https://img.shields.io/badge/Framer-0055FF?logo=framer&logoColor=white)](https://magicglyphs.com/docs/framer/) [![Lottie](https://img.shields.io/badge/Lottie-00B39B?logo=lottiefiles&logoColor=white)](https://magicglyphs.com/docs/native-lottie/) [![GIF, MP4 and WebM](https://img.shields.io/badge/GIF,_MP4_and_WebM-555555)](https://magicglyphs.com/docs/images-video/) [![MCP server](https://img.shields.io/badge/MCP_server-000000?logo=modelcontextprotocol&logoColor=white)](https://magicglyphs.com/docs/mcp/)

## Plugins and extensions

Use Magic Glyphs without leaving the tool you work in. They all load icons from the same library, so new icons appear in each one without an update.

- **VS Code, Cursor, Windsurf:** [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=lewisjohnvillamor.magic-glyphs). Search and preview icons in a side panel, then insert them as React or Vue components, HTML tags or native code. ([docs](https://magicglyphs.com/docs/vscode/))
- **Framer:** [Framer Marketplace](https://www.framer.com/marketplace/plugins/magic-glyphs/). Insert animated icons with style, colour, trigger (including loop) and sound controls, or as static SVG; with Pro, describe a new icon and AI draws and animates it in Framer, or bring one in from the icon maker by its share link. ([docs](https://magicglyphs.com/docs/framer/))
- **Figma:** [Figma plugin](https://magicglyphs.com/docs/figma/). Place icons in your designs and export their motion.
- **WordPress:** [download the plugin](https://magicglyphs.com/downloads/magic-glyphs-wordpress.zip). A block and a shortcode for animated icons. ([docs](https://magicglyphs.com/docs/site-builders/))
- **Claude:** find Magic Glyphs in Claude's connector directory, or add the server URL `https://magicglyphs.com/mcp`. Ask for an icon, a sound or icons for a whole page. ([docs](https://magicglyphs.com/docs/ai/claude/))
- **ChatGPT:** add the server URL `https://magicglyphs.com/mcp` as a custom app. Find icons, pick sounds and convert code from other icon sets in the chat. ([docs](https://magicglyphs.com/docs/ai/chatgpt/))
- **Coding assistants:** the [MCP server](#mcp-server-for-coding-assistants), `npx magic-glyphs-mcp`, for Cursor, Claude Code, Codex, Copilot, Windsurf and others.
- **Gemini CLI:** the MCP server plus a guide for Gemini, in one step. ([docs](https://magicglyphs.com/docs/ai/gemini/))

  ```bash
  gemini extensions install \
    https://github.com/lewisjohnvillamor/magicglyphs
  ```

## Install

```bash
npm install magic-glyphs
# or
yarn add magic-glyphs
pnpm add magic-glyphs
bun add magic-glyphs
deno add jsr:@magicglyphs/magic-glyphs
npx jsr add @magicglyphs/magic-glyphs   # JSR without Deno
```

- **Rust:** `cargo add magic-glyphs` ([crates.io](https://crates.io/crates/magic-glyphs))
- **Avalonia (.NET):** `dotnet add package MagicGlyphs.Avalonia` ([NuGet](https://www.nuget.org/packages/MagicGlyphs.Avalonia))
- **Godot 4:** the [magicglyphs-godot](https://github.com/lewisjohnvillamor/magicglyphs-godot) add-on
- **Coding assistants:** `claude mcp add magic-glyphs -- npx -y magic-glyphs-mcp` ([MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.lewisjohnvillamor/magic-glyphs))
- **Gemini CLI:** `gemini extensions install https://github.com/lewisjohnvillamor/magicglyphs`
- **Everything else:** the [command line tool](https://magicglyphs.com/docs/cli/) exports for SwiftUI, Compose, Flutter, React Native, WinUI, MAUI, Qt, Unity, Lottie, GIF and MP4

No install at all: this one line gives you the free icons.

```html
<script defer
src="https://cdn.jsdelivr.net/npm/magic-glyphs/web/magic-glyphs.all.js">
</script>
```

The command line tool needs Node.js 18 or later. The browser code has no dependencies.

## Quick start

### HTML, no build step

```html
<script defer
  src="https://unpkg.com/magic-glyphs/web/magic-glyphs.all.js">
</script>

<magic-glyph name="heart"></magic-glyph>
<magic-glyph name="bell" variant="duotone" size="32" sound>
</magic-glyph>

<!-- a mute switch for visitors -->
<magic-glyphs-sound-toggle></magic-glyphs-sound-toggle>
```

Works the same in Astro, Svelte, SvelteKit, Angular, Solid, Lit, WordPress (plugin included) and Shopify (snippet included). Icons take the text colour, so Tailwind classes like `text-rose-500` work.

### React and Next.js

```bash
npx magic-glyphs add heart bell --format react --out src/icons
```

```tsx
import HeartGlyph from './icons/HeartGlyph';

<HeartGlyph size={24} label="Like" sound soundOptions={{ pitch: 2 }} />
```

Components are typed in TypeScript projects and marked `'use client'`, so they work inside Next.js server components.

### Vue and Nuxt

```bash
npx magic-glyphs add heart bell --format vue --out components
```

```vue
<HeartGlyph :size="24" label="Like" />
```

### shadcn

```bash
npx magic-glyphs shadcn
npx shadcn@latest add @magic-glyphs/heart
```

### Native apps: SwiftUI, Jetpack Compose, Compose Multiplatform, Flutter, WinUI, .NET MAUI, Avalonia, React Native

`add` writes one component file per icon with its animation inside, plus its sound as a WAV file with `--sound`. Add the one player package your platform needs, export, and use the component:

- **SwiftUI** (iOS 15, macOS 12): add the Swift package `airbnb/lottie-ios` 4.4+, export with `--format swiftui`, use `HeartGlyph(size: 28, label: "Like")`.
- **Jetpack Compose** (API 24+): add `com.airbnb.android:lottie-compose:6.6.0`, export with `--format compose`, use `HeartGlyph(size = 28.dp, sound = true)`.
- **Compose Multiplatform:** add `io.github.alexzhirkevich:compottie:2.0.0`, export with `--format compose-multiplatform`, use `HeartGlyph(size = 28.dp, onPlay = { })`.
- **Flutter:** run `flutter pub add lottie audioplayers`, export with `--format flutter`, use `const HeartGlyph(size: 28, sound: true)`.
- **WinUI 3** (.NET 9+): run `dotnet add package CommunityToolkit.WinUI.Lottie`, export with `--format winui`, use `new HeartGlyph(28) { Sound = true }`.
- **.NET MAUI:** run `dotnet add package SkiaSharp.Extended.UI.Maui`, then call `builder.UseSkiaSharp()`; export with `--format maui`, use `new HeartGlyph(size: 28)`.
- **Avalonia:** nothing to add (or the `MagicGlyphs.Avalonia` NuGet package for the free set); export with `--format avalonia`, use `new HeartGlyph(size: 28, color: "#e11d48")`.
- **React Native:** add `lottie-react-native`, export with `--format react-native`, use `<HeartGlyph size={28} />`.

```bash
npx magic-glyphs add heart bell --format swiftui \
  --sound --out MyApp/Icons
```

Every icon plays when tapped. Colour and style are set when you export (`--color "#2747f5" --style duotone`). Where the sound file goes differs by platform (the app bundle, `res/raw`, `assets/`, `Resources/Raw`), and each docs page has the full steps: [SwiftUI](https://magicglyphs.com/docs/swiftui/), [Jetpack Compose and Compose Multiplatform](https://magicglyphs.com/docs/jetpack-compose/), [Flutter](https://magicglyphs.com/docs/flutter/), [WinUI](https://magicglyphs.com/docs/windows/), [.NET MAUI](https://magicglyphs.com/docs/maui/), [Avalonia](https://magicglyphs.com/docs/avalonia/), [React Native](https://magicglyphs.com/docs/react-native/).

Lottie files are also available with `--format lottie` for any Lottie player.

### Tauri and other web-view apps

Use the HTML, React, Vue or Svelte setup above: Tauri, Dioxus and Leptos draw their interface in a web view.

## Options

| Attribute | Values | Default |
|---|---|---|
| `name` | Any icon name | required |
| `variant` | `outline`, `solid`, `duotone`, `glass`, `tile`, `offset`, `gradient`, `neon`, `dashed`, `multicolor`, `sticker`, `sketch`, `3d`, `clay`, `glitch`, `halftone`, `hatched`, `inline`, `metallic`, `holographic`, `blueprint`, `badge`, `paper`, `pixel`, `isometric`, `emboss`, `chalk`, `stamp` ([what each looks like](docs/theming.md#styles)) | `outline` |
| `size` | Pixels | `24` |
| `trigger` | `hover`, `click`, `load`, `visible`, `none` | `hover` |
| `sound` | Present to play the icon's sound; `off` to keep an icon silent | off |
| `label` | Accessible name; leave out for decorative icons | none |

Icons take their colour from CSS `color`. Three CSS variables tune the other styles:

```css
.my-area {
  color: #14162b;
  --mg-secondary: #4a35d6;   /* duotone fill */
  --mg-secondary-opacity: 0.22;
  /* colour cut out of solid icons; match your background */
  --mg-bg: #ffffff;
}
```

## Fill to a level

Give any icon a `value` from 0 to 1 (or a percentage) and it fills to that level, for ratings, progress, charge or storage. A new value eases the fill.

```html
<magic-glyph name="battery" value="0.62" fill-from="left" label="Battery"></magic-glyph>
<magic-glyph name="star" value="80%"></magic-glyph>
```

```jsx
<MagicGlyph name="star" value={rating / 5} fillFrom="left" label="Rating" />
```

`fill-from` is `bottom` (default), `top`, `left` or `right`. Set the fill colour with `--mg-fill`. [Fill guide](https://magicglyphs.com/docs/fill/)

### Line weight

Icons are drawn with a 2 line. Change it to sit beside lighter or heavier text:

```html
<magic-glyph name="heart" stroke="1.25"></magic-glyph>
<magic-glyph name="heart" size="48" stroke="2" absolute-stroke></magic-glyph>
```

`stroke` is the thickness on the icon's 24-unit grid, from 1 to 2.5. `absolute-stroke` keeps that thickness in pixels at any size, so a 16px icon and a 48px icon carry the same line. To set every icon on a page at once, use CSS: `magic-glyph { --mg-stroke: 1.5 }`. In React and Vue the props are `stroke` and `absoluteStroke`.

### Beside text, and two-state icons

```html
<button><magic-glyph name="heart" match-text trigger="parent"></magic-glyph> Like</button>
<magic-glyph name="play" on-name="pause" toggle label="Play"></magic-glyph>
```

- `match-text` sizes the icon to the text around it (1.25em) and picks a line weight for its font weight.
- `trigger="parent"` plays the icon when the button or link around it is hovered.
- `on` switches to a second state, another icon (`on-name`) or style (`on-variant`), with a swap animation; `toggle` makes it a button that flips on click and sends a `change` event.

In React and Vue: `matchText`, `trigger="parent"`, `on`, `onName`, `onVariant`. [Guide](https://magicglyphs.com/docs/web/)

## Sound

Every icon has a short synthesized sound matched to its motion, panned left or right by where the icon sits on screen. All sounds are levelled to the same loudness. Shape any icon's sound:

```html
<magic-glyph name="bell" sound
  sound-pitch="-3" sound-speed="1.2" sound-tone="-0.4">
</magic-glyph>
```

| Setting | Range |
|---|---|
| `sound-name` | any of the 100 built-in sounds, or the 428 in the extra pack (see below) |
| `sound-src` | your own audio file: a URL or `data:` URI |
| `sound-volume` | 0 to 2 |
| `sound-pitch` | -12 to 12 semitones |
| `sound-speed` | 0.5 to 2 |
| `sound-tone` | -1 (softer) to 1 (brighter) |
| `sound-pan` | 0 (centred) to 1 (follows the icon) |
| `sound-delay` | milliseconds, or `auto` to line impact sounds up with the motion |

To use the extra pack:

```js
import pack from 'magic-glyphs/sounds';
MagicGlyphs.sound.add(pack);
```

In React and Vue, use `soundOptions`. Browsers allow audio only after the visitor's first click or key press. [Hear every sound.](https://magicglyphs.com/docs/sound/)

## Icon maker

Paid licences include the **[icon maker](https://magicglyphs.com/maker/)**. Upload an SVG, paste SVG code, or drop in a PNG or JPG logo to trace it, or remix any library icon. It is fitted to the grid in the same line style. Choose a motion (pop, bounce, drop in, wiggle, swing, spin, slide, shake, float, pulse, tilt), shape its sound, and export SVG, React, Vue, HTML, Lottie, WAV or icon data. Your own icons then work everywhere the library does:

```bash
npx magic-glyphs add my-logo --from my-icons/ --format react
```

## Command line tool

```bash
# find icons
npx magic-glyphs search shopping cart
# the free set
npx magic-glyphs list --free
npx magic-glyphs add heart bell --format react --out src/icons
npx magic-glyphs add rocket --format lottie --sound
npx magic-glyphs bundle heart bell --out public/mg.js
# plain SVG files and sprites
npx magic-glyphs static --out public/icons
# newer version and new icons
npx magic-glyphs update
```

Formats for `add`: `svg`, `react`, `vue`, `html`, `json`, `lottie`, `wav`, `react-native`, `swiftui`, `compose`, `compose-multiplatform`, `flutter`, `winui`, `maui`, `avalonia`, `qml`, `godot`, `unity`, `rust`, `gif`, `apng`, `mp4`, `webm`, `spritesheet`.

## MCP server for coding assistants

```bash
npx -y magic-glyphs-mcp
```

Lets Claude, Cursor and other MCP clients search the library and insert icons in your project's format. It lives in the separate [`magic-glyphs-mcp`](https://www.npmjs.com/package/magic-glyphs-mcp) package so the icon package stays small.

What your assistant can do with it:

- **Find and add icons:** search, preview how an icon moves, and write icon files in any format, from React and Vue to SwiftUI, Compose, Flutter, Lottie, GIF and video.
- **Switch from another icon set:** move a project from Lucide, Heroicons, react-icons, Font Awesome, Material, Tabler, Phosphor, Feather, Radix or Iconoir in one step.
- **Fill a whole screen:** give it a page and get an icon and a sound for every button, link and menu item, plus sounds for any action ("payment failed", "added to cart").
- **Animate your logo** (paid plans): "the outer star bounces, the inner star spins". It splits your SVG or PNG into parts, gives each its motion, checks a preview and saves the icon in your project.

A short tutorial for each, plus one for switching from each icon set: [What your AI assistant can do](https://magicglyphs.com/docs/features/).

[![Magic Glyphs MCP server](https://mcprush.com/badge/magic-glyphs-mcp/card.svg)](https://mcprush.com/to/magic-glyphs-mcp?ref=badge)

**Gemini CLI extension.** This repository is also a Gemini CLI extension: `gemini extensions install https://github.com/lewisjohnvillamor/magicglyphs` sets up the server and a short guide ([`GEMINI.md`](GEMINI.md)) so Gemini knows when to use each tool.

**Claude Code plugin.** The plugin bundles the hosted MCP server (`https://magicglyphs.com/mcp`, nothing to install) with skills that pick the right icon and set up your framework. See [`plugins/magic-glyphs`](https://github.com/lewisjohnvillamor/magicglyphs/tree/main/plugins/magic-glyphs).

```
/plugin marketplace add lewisjohnvillamor/magicglyphs
/plugin install magic-glyphs@magic-glyphs
```

## The full library

```bash
npx magic-glyphs login YOUR-LICENCE-KEY
```

Buy a licence at **[magicglyphs.com/buy](https://magicglyphs.com/buy)**. `login` checks the purchase and downloads every icon to your computer; every command above then works with the whole library. Plans: Personal (1 person, 3 devices), Team (10 people, 20 devices), Business (50 people, 100 devices). For CI, `npx magic-glyphs build-key` makes a key that does not use a device.

![A sample of icons from the full library](https://magicglyphs.com/library-light.png)

## Where it works

| Platform | How | Tested |
|---|---|---|
| HTML, JavaScript, no build step | `<magic-glyph>` tag | yes |
| React, Next.js | `magic-glyphs/react`, generated components | Vite + TypeScript, Next.js App Router |
| Vue, Nuxt | `magic-glyphs/vue`, generated components | Vite + TypeScript, Nuxt 4 |
| Astro, Svelte, Tailwind CSS | `<magic-glyph>` tag | Astro 5, Svelte 5 + Tailwind 4 |
| shadcn | official registry | shadcn 4 |
| WordPress | plugin in `wordpress/` | PHP checked |
| Shopify | snippet in `shopify/` | |
| React Native | `--format react-native` | type-checked |
| SwiftUI | `--format swiftui` | built and tested for macOS and the iOS Simulator (lottie-ios 4) |
| Jetpack Compose | `--format compose` | built into an Android library (Compose BOM 2024.12, Lottie 6.6) |
| Flutter | `--format flutter` | analysed, rendered and tapped in a widget test (Flutter stable) |
| Windows (WinUI) | `--format winui` | built for x64 (Windows App SDK 1.6, .NET 9) |
| Qt Quick (QML) | `--format qml`, native vectors | rendered in Qt 6.12 |
| Avalonia | `--format avalonia` | rendered headless (Avalonia 11) |
| .NET MAUI | `--format maui` | built for Android (.NET 10) |
| Compose Multiplatform | `--format compose-multiplatform` | rendered on desktop (Compose 1.9, Compottie 2) |
| Godot, Unity, other game engines | `--format godot`, `unity`, `spritesheet` | not yet in the engines |
| Rust (egui, iced, Slint) | `cargo add magic-glyphs`, `--format rust` | tested |
| Email, slides, Canva, Notion, Slack, Discord | `--format gif`, `apng`, `mp4`, `webm` | decoded and checked |
| Framer | [Magic Glyphs plugin](https://www.framer.com/marketplace/plugins/magic-glyphs/) | live on the Framer Marketplace |
| VS Code, Cursor, Windsurf | [Magic Glyphs extension](https://marketplace.visualstudio.com/items?itemName=lewisjohnvillamor.magic-glyphs) | live on the Visual Studio Marketplace |
| Webflow, Framer, Wix, Squarespace, Ghost | script + embed | |
| Figma, FigJam, Figma Slides | Magic Glyphs plugin | panel tested |
| Tauri, Dioxus, Leptos | web setup | |
| Any Lottie player | `--format lottie` | checked against an independent renderer |
| Coding assistants | `magic-glyphs-mcp` | yes |

## Limitations

- **Native app components:** the Flutter package, the Avalonia NuGet package and the Godot add-on are built and tested in Flutter, Avalonia 11 and 12, and Godot 4.3 to 4.7, and the Qt and Rust outputs are rendered and tested. The per-icon SwiftUI, Jetpack Compose, Compose Multiplatform, Flutter, WinUI, Avalonia and MAUI exports are built in their real toolchains on every platform-test run (`.github/workflows/platforms.yml`), and Flutter, Avalonia and Compose Multiplatform are also rendered. Builds are not yet run on physical phones, and the Unity export has not yet been run in Unity.
- **MP4 and WebM from the command line** need ffmpeg; the icon maker makes them in the browser without it.
- **Sound in native apps** comes as a separate `.wav` file; Lottie and static SVG themselves are silent.
- **Glass style** is not available in Lottie, native or static SVG exports.
- **Icon maker:** SVG text must be converted to outlines first, and stroke widths are replaced by the library's line weight. Image tracing (beta) suits simple, high-contrast artwork, not photos.
- **Flags** are simplified to fit a small grid.
- **Reduced motion:** when a device asks for reduced motion, icons do not animate.

## Licence

Magic Glyphs uses two licences, like most icon libraries with a free and a paid tier:

- **This package is MIT licensed:** the code, the 1,500 free icons and the sounds. Use them in any personal or commercial project, change them and share them; keep the copyright notice with copies of the files. See [`LICENSE`](./LICENSE).
- **The paid icons** (everything that needs a licence key) are covered by the [commercial licence](https://magicglyphs.com/docs/terms/): a one-time purchase for the people in your plan, for any number of personal, commercial and client projects. Not allowed: reselling or redistributing them as icons, publishing them where others can download them, sharing keys, or using them to train or build icon generators.
- **The name** "Magic Glyphs" is not covered by either licence: please don't use it as the name of your own project.

## Guides

[Getting started](https://magicglyphs.com/docs/getting-started/) · [HTML, WordPress, Shopify](https://magicglyphs.com/docs/web/) · [React, Next.js, Vue, Nuxt](https://magicglyphs.com/docs/react-vue/) · [shadcn](https://magicglyphs.com/docs/shadcn/) · [Astro, Svelte, Tailwind](https://magicglyphs.com/docs/frameworks/) · [React Native](https://magicglyphs.com/docs/react-native/) · [SwiftUI](https://magicglyphs.com/docs/swiftui/) · [Jetpack Compose](https://magicglyphs.com/docs/jetpack-compose/) · [Flutter](https://magicglyphs.com/docs/flutter/) · [Windows](https://magicglyphs.com/docs/windows/) · [Tauri and Rust](https://magicglyphs.com/docs/tauri-rust/) · [Sound](https://magicglyphs.com/docs/sound/) · [CLI](https://magicglyphs.com/docs/cli/) · [MCP](https://magicglyphs.com/docs/mcp/) · [Every other framework](https://magicglyphs.com/docs/more-frameworks/) · [Webflow, Framer, Wix](https://magicglyphs.com/docs/site-builders/) · [GIF, PNG and video](https://magicglyphs.com/docs/images-video/) · [Qt](https://magicglyphs.com/docs/qt/) · [Avalonia](https://magicglyphs.com/docs/avalonia/) · [.NET MAUI](https://magicglyphs.com/docs/maui/) · [Rust crate](https://magicglyphs.com/docs/rust/) · [Godot](https://magicglyphs.com/docs/godot/) · [Unity](https://magicglyphs.com/docs/unity/) · [Figma](https://magicglyphs.com/docs/figma/)

## Support

Questions, licences, refunds or a bug: **[support@magicglyphs.com](mailto:support@magicglyphs.com)**, or open an issue on GitHub.

© 2026 Magic Glyphs · [magicglyphs.com](https://magicglyphs.com)
