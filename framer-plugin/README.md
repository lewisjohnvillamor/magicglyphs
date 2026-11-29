# Magic Glyphs for Framer

A Framer plugin that searches the Magic Glyphs animated icon library and puts icons on the canvas.

- **Insert animated icon** adds a code component (`MagicGlyph.tsx`) to the project and places an instance of it. The icon plays on hover, click, appear or scroll into view, and its style, colour, trigger, sound and volume are edited in Framer's right-hand panel. The component carries the Magic Glyphs runtime inside it, so the published site loads nothing else.
- **Insert as static SVG** adds a plain SVG layer.
- 120 icons are free. The rest need a licence key, entered once under **Licence key** (the key from a Gumroad receipt works as it is).

## Run it in Framer

```bash
npm install
npm run dev
```

In Framer: **Plugins → Developer Tools → Open Development Plugin**.

## Build the file for the Marketplace

```bash
npm run pack
```

This writes `plugin.zip`, the file Framer asks for when you submit a plugin.

## Check it without Framer

`test/` holds a stand-in for the Framer API (`stub.ts`) so the panel can be opened in a normal browser, and `component.cjs`, which compiles the generated component and renders it.
