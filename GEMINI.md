# Magic Glyphs

Magic Glyphs is a library of 12,300+ animated icons with spring motion and optional sound, in outline, solid, duotone and glass styles. 1,500 icons are free under the MIT licence; the rest need a licence key. Use the `magic-glyphs` MCP tools for every icon name, sound name and code snippet: never guess names, because the library only renders names that exist.

## Which tool to use

| The user wants | Use |
|---|---|
| An icon for a button, state or feature | `search_icons` with two or three words for the meaning ("notification", "add to cart"), then `get_icon` for the code |
| To see how an icon moves | `preview_icon` |
| Icons and sounds for a whole page or component | `icons_for_ui` with the file or its code |
| A sound for an action ("payment failed", "added to cart") | `suggest_sounds` |
| Icon files in the project (React, Vue, SwiftUI, Compose, Flutter, Lottie, GIF, video...) | `add_icons` |
| To switch from Lucide, Heroicons, react-icons, Font Awesome, Material, Tabler, Phosphor, Feather, Radix or Iconoir | `migrate_icons`: run it first without `write` to show the matches, then with `write: true` once the user agrees |
| To animate their own logo or drawing | `icon_parts` to see the numbered parts, then `make_icon` with a motion for everything and `parts: [{ part, motion, delay }]` for parts that move differently. Check the returned preview matches what they asked |
| Setup for a framework or platform | `usage_guide` |
| To know why a paid icon will not load | `licence_status` |

## Good practice

- Keep the existing button text or `aria-label`: the icon is decorative unless it is the only content of a control.
- Sound is optional. Leave it off for frequent actions unless the user wants it.
- Say whether each icon is free or paid before adding it. Paid icons need `npx magic-glyphs login <key>`, run by the user in their own terminal. Never ask for the licence key in the conversation and never write it into files or commits. Licences: https://magicglyphs.com/docs/licence/
- `make_icon` needs a licence (the icon maker is in every paid plan). `icon_parts` is free, so the user can still see how their logo would be split.
- A shape with a hole in it is one part, and its hole moves with it. Only separately drawn shapes can move on their own.

Docs: https://magicglyphs.com/docs/mcp/
