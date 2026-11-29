---
name: animate-logo
description: Turn the user's own logo or drawing (SVG or PNG) into an animated icon with sound, with a different motion for each part, e.g. "the outer star bounces and the inner star spins". Use when the user asks to animate their logo, a custom icon or their own artwork with Magic Glyphs.
---

# Animate a logo

This needs the local Magic Glyphs MCP server, because it reads the user's files and saves the icon into their project, and a Magic Glyphs licence (the icon maker is in every paid plan).

1. **Check the tools.** If `icon_parts` and `make_icon` are not available, ask the user to add the local server: `claude mcp add magic-glyphs -- npx -y magic-glyphs-mcp` (other clients: https://magicglyphs.com/docs/mcp/). Without it, point them to the icon maker in the browser: https://magicglyphs.com/maker/

2. **See the parts.** Call `icon_parts` with the file path (or the SVG markup). It returns a picture with each part in its own colour and a numbered list: size, position, holes, and which part sits inside which. Match the user's words ("the outer star", "the small dot") to part numbers. A shape with a hole is one part and its hole moves with it; if the user wants something to move that is not its own part, explain that it must be a separate shape in the artwork.

3. **Make it.** Call `make_icon` with the same artwork, a `name`, a `motion` for everything, and `parts: [{ part, motion, delay, still }]` for parts that differ. Motions: pop, bounce, drop, wiggle, swing, spin, slide, shake, float, pulse, tilt, jelly, flip, zoom, nod, rise, none, path. `strength` (0.2 to 2) sets how far it moves, `feel` is snappy, normal or bouncy, and `sound` picks a sound (`suggest_sounds` helps).

4. **Check the preview.** `make_icon` returns frames of the animation from left to right. Make sure the right parts move the way the user asked. If not, call `make_icon` again with changes.

5. **Use it.** The icon is saved as JSON in `magic-glyphs-icons/` and works by name with `get_icon`, `add_icons` and the CLI. Put the returned component or tag where the logo goes. To fine-tune by eye, the user can open the JSON in https://magicglyphs.com/maker/ with **Upload SVG, image or JSON**.

If `make_icon` says a licence is needed, tell the user; `icon_parts` still works so they can see how their logo would be split. Licences: https://magicglyphs.com/docs/licence/
