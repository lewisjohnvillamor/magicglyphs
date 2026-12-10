# MCP server

Step-by-step setup for each assistant, with a copy-paste prompt that animates every icon in your project: [AI assistants](https://magicglyphs.com/docs/ai/).

The MCP server lets a coding agent find icons and add them to your project in any format, switch you over from another icon set, pick sounds, and animate your own logo, without leaving the editor.

## Setup

The server speaks MCP over stdio. In any client that takes a JSON server list:

```json
{
  "mcpServers": {
    "magic-glyphs": { "command": "npx", "args": ["-y", "magic-glyphs-mcp"] }
  }
}
```

With Claude Code:

```bash
claude mcp add magic-glyphs -- npx -y magic-glyphs-mcp
```

With Gemini CLI, install the extension, which sets up the server and a short guide for Gemini:

```bash
gemini extensions install https://github.com/lewisjohnvillamor/magicglyphs
```

The server lives in its own small package, `magic-glyphs-mcp`, so that installing the icons does not pull in the MCP libraries. It uses the same licence login as the command line tool.

## Remote server (no install)

The website also answers MCP at `https://magicglyphs.com/mcp` (Streamable HTTP, read only). It can search all 10,100+ icon names, give ready-to-paste code for any icon, show a preview, suggest sounds, suggest icons for a whole screen from its code, rewrite one file from another icon set, list categories and return any setup guide as markdown. It does not export files; use the local server above for that.

```json
{
  "mcpServers": {
    "magic-glyphs-web": { "type": "http", "url": "https://magicglyphs.com/mcp" }
  }
}
```

Browser agents that support WebMCP find these tools on the site's pages automatically.

## Tools

The local server (`npx -y magic-glyphs-mcp`) has 16 tools.

**Find and use icons**

| Tool | What it does |
|---|---|
| `search_icons` | Keyword search. Arguments: `query`, optional `category`, `limit`. |
| `list_categories` | Categories with counts. |
| `get_icon` | One icon as `html`, `react`, `vue`, `svg`, `lottie`, `json` or a native format. Arguments: `name`, optional `format`, `style`, `color`, `secondary`, `size`. Returns a suggested file name and the content. |
| `preview_icon` | A picture of the icon's animation, frame by frame from left to right, so the assistant can check how it moves before suggesting it. |
| `add_icons` | Writes icon files into the project in any format: React, Vue, HTML, SVG, Lottie, GIF, APNG, video, WAV, sprite sheets, and native code for SwiftUI, Jetpack Compose, Flutter, React Native, WinUI, .NET MAUI, Avalonia, Qt, Godot, Unity and Rust. React and Vue come out in TypeScript when the project has a `tsconfig.json`. |
| `usage_guide` | Install and usage steps for one platform. |

**Sounds and whole screens**

| Tool | What it does |
|---|---|
| `list_sounds` | Every built-in sound by family, and how to use your own audio file or a designed sound. Optional `family`. |
| `suggest_sounds` | Sounds for what something does, such as "payment failed" or "added to cart", with why each fits. |
| `icons_for_ui` | Give a component or page (code or a file) and get an icon and a sound for each button, link, menu item and labelled control. |

**Switch from another icon set**

| Tool | What it does |
|---|---|
| `migrate_icons` | Moves code from Lucide, Heroicons, react-icons, Font Awesome, Material (MUI), Tabler, Phosphor, Feather, Radix or Iconoir. It matches each icon to a Magic Glyphs icon and rewrites React and Vue code to `<MagicGlyph name="..." />`. Give `code`, a `file` or a `folder`. Files change only with `write: true`; otherwise it reports the plan. Icons with no good match are left as they are. |

**Animate your own logo (icon maker, paid plans)**

| Tool | What it does |
|---|---|
| `icon_parts` | Reads an SVG (markup or file) or a PNG file and splits it into parts the way the [icon maker](https://magicglyphs.com/docs/maker/) does. Returns a picture with each part in its own colour and a numbered list with each part's size, position and holes. Free to use. |
| `make_icon` | Builds the animated icon: one motion for everything, and a different motion, start delay, own timing (amount, speed, bounce) or "still" for any part. Saves the icon data in `magic-glyphs-icons/`, returns a preview and ready code, and the icon then works by name in every other tool and the CLI in that project. Needs a licence. |
| `share_icon` | Makes a link that plays an icon with its sound in the browser and lets the receiver open a copy in the icon maker. For icons made with `make_icon` and the free icons; paid library icons are refused. The icon travels inside the link, so nothing is uploaded. Paid plans. |
| `list_illustrations` | Lists the detailed animated illustrations that come with the paid plans. |
| `add_illustrations` | Downloads illustrations as animated SVG files into the project. Paid plans. |
| `licence_status` | Your plan, whether paid icons and the icon maker are available on this computer, and what to do if not. |

Only `migrate_icons` (with `write: true`), `add_icons`, `make_icon` and `add_illustrations` write files; the others only read.

## Animate a logo by asking

> Animate my logo at `public/logo.svg`: the outer star should bounce, and the inner star should only spin. Use Magic Glyphs.

The assistant calls `icon_parts` to see the parts:

```text
Part 1: large filled shape, centre, with 1 hole
Part 2: small filled shape, centre, inside part 1
```

Then `make_icon` with `motion: "bounce"` and `parts: [{ part: 2, motion: "spin" }]`. It gets back a filmstrip to check the result, the icon saved as `magic-glyphs-icons/acme-logo.json`, and a ready component. Ask for changes in plain words ("make the spin start a little later", "bouncier") and it calls `make_icon` again with a `delay` or `feel: "bouncy"`.

Motions: pop, bounce, drop, wiggle, swing, spin, slide, shake, float, pulse, tilt, jelly, flip, zoom, nod, rise, none (still), and `path` (follows points you give). `strength` sets how far it moves and `feel` is snappy, normal or bouncy, exactly as in the icon maker.

Only separate shapes can move on their own. A shape with a hole in it, like a ring, is one part: its hole moves with it. If you want the middle of your logo to move separately, it needs to be its own shape in the artwork. PNGs are traced into shapes; SVG gives the cleanest result.

To fine-tune by eye, open the saved `.json` file in the [icon maker](https://magicglyphs.com/maker/) with **Upload SVG, image or JSON**.

## Errors

Unknown names return suggestions ("Did you mean: ..."), unknown categories return the valid list, and unsupported combinations (for example Lottie in the glass style) say why.

## Your own icons

Set `MAGIC_GLYPHS_CUSTOM` to a folder of icon data exported from the icon maker, and the assistant can search and insert those too:

```json
{ "mcpServers": { "magic-glyphs": { "command": "npx", "args": ["-y", "magic-glyphs-mcp"], "env": { "MAGIC_GLYPHS_CUSTOM": "/path/to/my-icons" } } } }
```
