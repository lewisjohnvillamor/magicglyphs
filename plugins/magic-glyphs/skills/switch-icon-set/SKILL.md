---
name: switch-icon-set
description: Move a project from Lucide, Heroicons, react-icons, Font Awesome, Material (MUI), Tabler, Phosphor, Feather, Radix or Iconoir to Magic Glyphs animated icons. Use when the user wants to replace their current icons with animated ones, switch icon libraries, or "make all my icons animated".
---

# Switch to Magic Glyphs from another icon set

1. **Find the files.** Look for imports from `lucide-react`, `lucide-vue-next`, `@heroicons/react`, `react-icons/*`, `@fortawesome/*`, `@mui/icons-material`, `@tabler/icons-react`, `@phosphor-icons/react`, `react-feather`, `@radix-ui/react-icons` or `iconoir-react`.

2. **Convert each file.** Call `migrate_icons` with the file's code (and `file_name`, so Vue files are handled as Vue). It returns each icon matched to a Magic Glyphs icon (`same name`, `same meaning` or `closest match`), whether it is free, and the rewritten code using `<MagicGlyph name="..." />` from `magic-glyphs/react` or `magic-glyphs/vue`.

3. **Check before writing.** Show the user the matches. Ask about any `closest match` that looks wrong, and use `search_icons` for a better one. Icons with no good match (brand logos, for example) are left as they are.

4. **Write the files**, then add the package: `npm install magic-glyphs`. When nothing imports the old icon package any more, offer to remove it from package.json.

5. **Paid icons.** If matches are paid icons and the user has no licence, say so and offer free alternatives (`search_icons` with `free_only: true`), or link https://magicglyphs.com/docs/licence/.

With the local server (`npx -y magic-glyphs-mcp`), `migrate_icons` can take a `folder` and scan the whole project, and `write: true` changes the files itself.
