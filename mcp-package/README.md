# magic-glyphs-mcp

MCP server for [Magic Glyphs](https://www.npmjs.com/package/magic-glyphs), the animated icon library. It lets a coding assistant search the icons and fetch one in the form your project needs.

[![Magic Glyphs MCP server](https://mcprush.com/badge/magic-glyphs-mcp/card.svg)](https://mcprush.com/to/magic-glyphs-mcp?ref=badge)

## Setup

In any client that takes a JSON server list:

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

## Tools

| Tool | What it does |
|---|---|
| `search_icons` | Keyword search across the whole library |
| `list_categories` | Categories with counts |
| `get_icon` | One icon as HTML, React, Vue, SVG, Lottie or JSON |
| `list_sounds` | The built-in sounds by family, and how to use your own |
| `usage_guide` | Install and usage notes for a platform |

120 icons are free. For the rest, run `npx magic-glyphs login <your licence key>` once on the same computer; the server uses that login.
