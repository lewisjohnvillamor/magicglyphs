# magic-glyphs-mcp

MCP server for [Magic Glyphs](https://www.npmjs.com/package/magic-glyphs), the animated icon library. It lets a coding assistant search the icons, add them to your project in any format, switch you over from another icon set, pick sounds, and animate your own logo.

[![Magic Glyphs MCP server](https://mcprush.com/badge/magic-glyphs-mcp/card.svg)](https://mcprush.com/to/magic-glyphs-mcp?ref=badge) [![Magic Glyphs — listed on Serverdex](https://serverdex.io/brand/badge.svg)](https://serverdex.io/server/io-github-lewisjohnvillamor-magic-glyphs?utm_source=badge)

## Setup

In any client that takes a JSON server list:

```json
{
  "mcpServers": {
    "magic-glyphs": {
      "command": "npx",
      "args": ["-y", "magic-glyphs-mcp"]
    }
  }
}
```

With Claude Code:

```bash
claude mcp add magic-glyphs -- npx -y magic-glyphs-mcp
```

## Tools

| Tool | What it does |
|---|---|
| `search_icons` | Keyword search across the whole library |
| `list_categories` | Categories with counts |
| `get_icon` | One icon as HTML, React, Vue, SVG, Lottie, JSON or a native format |
| `preview_icon` | A frame-by-frame picture of the icon's animation |
| `add_icons` | Write icon files into the project, in any format (React, Vue, SwiftUI, Compose, Flutter, Lottie, GIF, video...) |
| `list_sounds` | The built-in sounds by family, and how to use your own |
| `suggest_sounds` | Sounds for an action, e.g. "payment failed", with why each fits |
| `icons_for_ui` | An icon and a sound for every button, link and menu item in a page |
| `migrate_icons` | Switch code from Lucide, Heroicons, react-icons, Font Awesome, Material, Tabler, Phosphor, Feather, Radix or Iconoir |
| `icon_parts` | Split your own SVG or PNG logo into numbered parts, with a picture |
| `make_icon` | Animate your logo: a motion for all of it, and a different motion or timing for any part (paid plans) |
| `share_icon` | A link that plays your icon with sound and opens a copy in the icon maker (paid plans) |
| `list_illustrations` | The detailed animated illustrations in the paid plans |
| `add_illustrations` | Download illustrations as animated SVG files (paid plans) |
| `licence_status` | Your plan and what is available on this computer |
| `usage_guide` | Install and usage notes for a platform |

Example: *"Animate my logo at public/logo.svg: the outer star bounces and the inner star only spins."* Guide: https://magicglyphs.com/docs/mcp/

1,500 icons are free. For the rest, run `npx magic-glyphs login <your licence key>` once on the same computer; the server uses that login.
