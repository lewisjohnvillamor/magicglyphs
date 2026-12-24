# Changelog

## 0.23.0

Curated sound collections, more free sounds, and sounds that fit the icon. No icon was added, removed or renamed.

- **Sound collections.** A collection is 16 matching sounds for a whole app: tap, press, toggle on and off, open, close, success, error, warning, notify, message, send, delete, loading, complete and reward. **Soft** and **Minimal** are free. **Glass, Wood, Paper, Cosy, Arcade, Future, Playful** and **Classic** come with the paid plans. `MagicGlyphs.sound.play('soft-success')` plays one and `MagicGlyphs.sound.collections()` lists them.
- **88 more free sounds** in the extra pack: food, home, people, tools, travel, sport and nature. Every sound that was free stays free.
- **`magic-glyphs sounds`** lists every sound and saves any of them, or a whole collection, as WAV or MP3 files or as one script for a web page. `login` and `sync` also download the Pro sounds.
- **Sounds that fit.** More than 1,000 icons play something closer to what they show: ships have a ship's horn, the printer prints, the flag flaps, trumpets play a fanfare. Set `sound` to go back to another one, as before.
- **Tidier lists.** 28 sounds that were nearly the same as another are no longer listed. They still play by name.
- **MCP server:** `list_sounds` covers the collections and marks what needs a licence.

## 0.22.1

Motion corrected in 1,265 icons, 57 of them free. No icon was added, removed or renamed.

- **Everything moves the way it faces.** Arrows go where they point, trucks, carts and animals move forwards, rain and drips fall.
- **Every motion ends where the icon rests.** Gears, coins, recycling arrows and about 50 `lock-`, `mic-` and `video-` icons no longer jump at the end.
- **Parts stay together.** Eyes, knobs, blades and roofs turn or grow around their own centre instead of drifting off.
- **Lines stay inside.** Text lines, chart bars and the slash on "off" icons no longer overshoot their card or frame.
- **Matching pairs:** left and right panels, diagonal arrows, and up and down icons now share matching motion and sounds.

## 0.22.0

1,500 icons are now free, live states with sound, 160 new AI, coding and app icons, and an MCP server that works on icons with you.

- **1,500 free icons under the MIT licence, no sign-up** (was 120). `magic-glyphs/icons/NAME` works for every one, `magic-glyphs/icons-free.json` holds them all, and the CLI, MCP server and shadcn registry hand them out without a key. `magic-glyphs/icons.json` and the ready-made script stay at 120 everyday icons, so nobody's page gets heavier.
- **MCP server, 20 tools:** `open_icon` and `edit_icon` pass an icon back and forth between your assistant and the icon maker through its link, `live_states` writes the code for progress icons from your app's own status words, `check_project` finds wrong, retired or unlabelled icons, and five ready-made prompts.
- **Motion that makes sense:** 48 icons whose motion contradicted the object now move as it would: the anchor drops, the nail is driven in, the kettle tips, `chevrons-left` moves left.
- **Icons registered late are drawn:** an icon whose data arrives after its tag now appears by itself.

- **Live states on every icon.** `state="waiting"`, `working`, `done` or `failed` on `<magic-glyph>`, and a `state` prop in React and Vue. Waiting is dashed and breathes, working runs a light along the icon's own lines, done draws a tick, failed draws a cross and shakes. With sound on there is a quiet tick while it works and a chime when it is done. It works in all 28 styles and on your own icons; in 44 icons the mark is drawn inside the icon. `MagicGlyphs.svg(name, { state })` draws a state and `MagicGlyphs.live(element, state, name)` moves it. The player grows from about 10 KB to about 12 KB compressed.
- **Agents and robots:** `coding-agent`, `subagent`, `agent-handoff`, `cloud-agent`, `watch-agent`, `robot-thinking`, `robot-happy`, `robot-wave`, `robot-dog` and more.
- **AI:** `mcp-server`, `prompt-library`, `prompt-template`, `context-window`, `compact-context`, `tokenizer`, `extended-thinking`, `deep-research`, `stop-generating`, `approve-once`, `approve-always`, `auto-accept`, `kill-switch`, `voice-orb`, `dictate`, `remove-background`, `magic-eraser` and more.
- **Second round:** `agent-chat`, `agent-schedule`, `effort-low`, `effort-medium`, `effort-high`, `chat-branch`, `memory-add`, `rate-limited`, `session-replay`, `split-view`, `tone-of-voice`, `outpaint` and more.
- **Git and code:** `git-push`, `git-pull`, `git-clone`, `git-rebase`, `git-squash`, `git-stash`, `git-amend`, `git-revert`, `git-tag`, `worktree`, `branch-switch`, `localhost`, `run-code`, `dry-run`, `flame-graph`, `multi-cursor`, `storage-bucket`.
- **33 icons redrawn** with new motion, among them `robot-arm`, `gpu`, `fridge`, `presenter`, `date-picker`, `kanban`, `timeline`, `toast`, `traffic-light`, `library`, `solar-panel` and `virtual-try-on`.
- **Easier to find:** words such as "regenerate", "fact check" and "multi agent" now lead to the icons that show them.

## 0.21.1

Better motion for 1,445 icons. No drawing or name changed.

- **1,014 icons that tilted as one block or barely moved** now move by their parts: lids lift, stems sway, wheels bounce, eyes blink. Among them are the free icons `book`, `briefcase`, `apple` and `pizza`.
- **431 icons with a corner symbol** no longer share one motion. Keys turn, sparkles spin, eyes blink, trash cans tip.

## 0.21.0

298 completely new icons. Each is a new drawing with its own motion and sound, not a variant of an older icon.

- **Software and AI:** `oauth-flow`, `jwt-token`, `event-loop`, `memory-leak`, `hash-table`, `data-warehouse`, `etl-pipeline`, `confusion-matrix`, `attention-head`, `rag-pipeline`, `prompt-chain` and more.
- **Interface and design:** `design-tokens`, `component-variant`, `baseline-grid`, `sticky-header`, `pull-to-refresh`, `product-tour`.
- **Business:** `customer-journey`, `burn-rate`, `break-even-point`, `supply-demand`, `compound-interest`.
- **Medical, anatomy and lab:** `dialysis-machine`, `dentures`, `surgical-mask`, `thyroid`, `pancreas`, `uterus`, `microplate`, `thermocycler`.
- **Animals, music, vehicles and myth:** `t-rex`, `polar-bear`, `crayfish`, `drum-kit`, `grand-piano`, `monster-truck`, `steamboat`, `medusa`, `werewolf`, `trojan-horse`.
- **Sports, food, clothing, places and events:** `golf-cart`, `football-helmet`, `club-sandwich`, `denim-jacket`, `suspension-bridge`, `balloon-dog`.

## 0.20.0

Clearer icons in every style, and faults fixed in solid and in motion.

- **About 580 icons redrawn.** Tiny corner marks and symbols squeezed into small circles are now one bold symbol in a cleanly cut corner (`settings-lock`, `banknote-check`, `payment-pending`, `order-confirmed`), and crowded drawings such as mosaic, portcullis, corn and caduceus are simpler. Each has a motion to match.
- **1,389 more weak combinations retired**, such as `histogram-lock`. Their names keep working, and `data/retired.json` lists the icon to use instead.
- **Styles:** halftone and hatched now keep inner details such as numbers, faces and slashes. Inline and neon keep filled dots and shapes whole. Pixel, isometric and holographic show details more clearly.
- **Solid:** 150 icons such as razor, tassel, pillar and pipe-organ were missing some of their lines in solid and the styles built on it. They are complete now.
- **Motion:** 80 icons that did not move at all, such as wind-farm, water-wheel and dharma-wheel, now spin as intended, and 138 more got back a part that stood still.

## 0.19.0

A new look for the whole library, 1,351 new icons, and 1,351 weak ones retired.

- **New default look, at home in shadcn/ui:** icons are drawn about 10% larger in their frame, corners are softer, and the default line is 2 instead of 1.75, so they sit beside Lucide icons at the same size and weight. To keep the lighter line, set `--mg-stroke: 1.75` or pass a stroke of 1.75.
- **1,351 new icons**, picked by comparing the names other icon sets agree on with ours: file types, calendar dates and weekdays, function keys, table and layout editing, alignment, charts, currencies on receipts, bags and files, off states, vertical batteries, window and blind states, form fields, git, folder and file moves, dashed placeholders, moon phases, table borders, circuit symbols, and everyday actions such as `user-cog`, `mail-search`, `cart-search`, `phone-lock` and `package-pin`.
- **1,351 weak combinations retired**, such as `kazoo-lock`. Lists, search and counts leave them out. Their names keep working, so nothing breaks. `data/retired.json` lists each one with the icon to use instead.
- **Icons with a symbol inside are redrawn.** Windows, calendars, folders, files, users, mail, phones, carts, books, servers and many other families now share one set of bold symbols, set in a cleanly cut corner.
- **Faces and jobs:** 44 faces that looked alike now have their own expression or symbol, and 29 jobs hold a clear tool. Each has a new motion.
- **Slashed icons** such as `mic-off` and `eye-off` leave a clean space beside the slash.
- **Lookalikes and unclear drawings redone:** whirlpool, quilt, stop-sign, socket, thermostat, birdcage, hubcap, keytar, bagpipes, magic-carpet and well over a hundred others. Alert and info versions are easy to tell apart.
- Icons can carry a separate shape for their filled styles (`b` on a layer), so solid and duotone stay crisp when the outline has a gap. Older versions ignore it.

## 0.18.12

- **Redrawn icons:** bird, cat, car, fish, taxi, hammer, scarf, tape, coat, satellite, motorcycle, hamster and police-car, along with the badge versions of car, taxi, tape and satellite. Names, sounds and motions are kept.
- **54 more redrawn:** 35 animals, including crocodile, eagle, swallow, piglet, skunk, hammerhead and tree-frog, and 19 everyday icons, including wheelchair, speedboat, takeoff, landing, stapler, earbuds and karaoke. Their badge versions match.
- **Rounded corners:** 895 icons in the full library now have the same soft corners as the core set.
- **NuGet (Avalonia):** all 120 free icons now have the current drawings, motions and sounds.

## 0.18.11

- **Framer plugin 1.3.0:** a **✦ Create with AI** tab (Pro). Describe an icon and AI draws it in the house style, animates it and picks a sound; keep chatting to change it, draw 3 versions to pick from, undo any step, then insert it animated or as SVG. Uses your own Anthropic, OpenAI, Google or OpenRouter key, sent straight to the provider. Icons from the icon maker come in by their share link.
- **Framer plugin 1.3.0:** **Loop (autoplay)** in Plays on, with a pause you set; a Pro card that shows what Pro unlocks; the 0.18.10 runtime.
- **MCP server:** the `framer` guide is now the Framer plugin guide, and `draw_icon` says how to bring the result into Framer.

## 0.18.10

- **MCP server:** `add_icons` accepts only real icon names (lowercase letters, digits and dashes), so a name can no longer be read by the command line as one of its options.
- **Licence server:** a Polar buyer is only switched off when Polar itself reports a refund or revocation, never because of a setting missing on the server; the licence stamp on downloads is placed correctly however the file arrives.

## 0.18.9

- **burst-mode** has its own layered motion: the two back frames tuck behind the front one and fan out in turn while the front frame pulses.
- **MCP server:** `share_icon` now recognises a paid library drawing by its shape, so one that was exported as SVG and brought back with `make_icon` is still refused.
- **MCP server:** a part's `speed` in `make_icon` now scales its timing, stiffness and damping by the same amount, so a fast part keeps its bounce.

## 0.18.8

- **The 203 leftover variants now have layered motion too.** 108 badge variants of maracas, marker, satellite, stylus, unplug, pager, radiator, siren, stool, version, xylophone and synthesizer take their base icon's motion, and 95 related icons (lower-case letters, headings, arrows in shapes, toggles and others) got motion built by hand.

## 0.18.7

- **Layered motion for the last 246 icon families.** Every remaining family now has motion built by hand, with parts that move on their own: mailbox, metronome, mousetrap, parchment, robot, safe, scale, shredder, stapler, tambourine, typewriter, the 26 letters, and the rest. Carried to 1,236 of their variants.

## 0.18.6

- **MCP server: share links.** `share_icon` makes a link that plays an icon with its sound and lets the receiver open a copy in the icon maker. It works for icons made with `make_icon` and for the free icons; the icon travels inside the link, so nothing is uploaded.
- **MCP server: illustrations.** `list_illustrations` and `add_illustrations` list the paid illustrations and download them into a project.
- **MCP server: a part's own timing.** `make_icon` takes `amount`, `speed` and `bounce` for any part, the same as the sliders in the icon maker.
- **Fixed:** `magic-glyphs-mcp` installed the 0.17 library, so icons and motions added in 0.18 were missing from `npx magic-glyphs-mcp`. It now installs the matching version.

## 0.18.5

- **More families.** Motion rebuilt for 60 more icons and 504 of their variants: flowchart, gantt, gauge, gavel, gong, harp, headset, house, invoice, kanban, landline, leaderboard and others. The drawings are unchanged.

## 0.18.4

- **More families.** Motion rebuilt for 117 more icons and 1,048 of their variants: speech bubbles, chats, cards and banknotes, calculator, bank, books, checklist, barcode, boombox, clapperboard, curtain, drums, equalizer, dialpad, conveyor, factory, faucet and others. The drawings are unchanged.

## 0.18.3

- **More everyday icons.** Motion rebuilt for 85 more: arrows, check, plus, warning, alarm, stopwatch, devices (laptop, monitor, phone, keyboard, router), editing tools, media controls, shields and doors. The drawings are unchanged.
- **Variants follow.** 398 badge variants of those icons (monitor-play, send-plus, settings-lock and so on) now move the same way as the icon they are built on.

## 0.18.2

- **Everyday icons.** Motion rebuilt for 83 of the most-used icons (bell, heart, trash, send, download, search, settings, mail, lock, cart, chat, charts, code, truck, party-popper and more): a small wind-up, parts that move one after another, and a settle. The drawings are unchanged.
- **Weather.** Layered, sequenced motion for 16 weather icons: sun rays pulse in a wave, rain and snow fall drop by drop, lightning flashes twice, wind gusts sweep out, the umbrella snaps open. New: lightning and weather-vane.
- **Sea life.** Layered, sequenced motion for anchor, jellyfish, shell, starfish, turtle and whale (the jellyfish and shell are also redrawn). New: angelfish, monstera, pearl and sea-turtle.

## 0.18.1

- **Nature icons.** Redrawn with separate parts that move on their own: daisy, four-leaf-clover, snowflake and spring-blossom. New: coral, eucalyptus, ginkgo, pine-cone and succulent.

## 0.18.0

- **Flower icons.** Six flowers are redrawn with separate, evenly spaced petals that open one after another (cherry-blossom, daffodil, hibiscus, poppy, sunflower, tulip), and five are new: anemone, camellia, cosmos, dahlia and lotus-bloom.
- **Illustrations.** A first pack of 12 detailed, animated botanical flowers for paid plans. Download them with `magic-glyphs illustrations add <name>`; play them on scroll, tap or hover, with sound, through the new `<magic-illustration>` element (`magic-glyphs/illustration`). See [Illustrations](docs/illustrations.md).

## 0.17.1

- **Enter and exit effects.** `enter` and `exit` take `fade`, `pop`, `rise`, `drop` or `spin`; the `hide` attribute, `hide()` and `show()` take an icon away and bring it back. New events: `enterend`, `exitend`.

## 0.17.0

- **Programmable icons.** `<magic-glyph>` takes named `states` with a `state` to switch between them, `loop` to keep playing while something loads, and `hold` to fill while pressed. New events: `motionend`, `statechange`, `hold`, `holdcancel`.
- **Cleaner drawings.** Thin parts that were drawn as narrow outlined boxes are now single lines (about 580 icons), tightly packed lines are spaced out, and about 110 busy or awkward designs were redrawn, including 36 animals and the Christmas tree.
- **MCP server.** Search results say which icons are free and which are in the full library.
- **Starter pack.** A Starter licence key opens 500 icons.

## 0.16.0

- 24 new styles on the web, 28 in all: `tile`, `offset`, `gradient`, `neon`, `dashed`, `multicolor`, `sticker`, `sketch`, `3d`, `clay`, `glitch`, `halftone`, `hatched`, `inline`, `metallic`, `holographic`, `blueprint`, `badge`, `paper`, `pixel`, `isometric`, `emboss`, `chalk` and `stamp`, for every icon, with the same motion and sound. Set them with `variant` (or `style` in `MagicGlyphs.svg()`). New colour properties: `--mg-tile`, `--mg-tile-opacity`, `--mg-sticker`, `--mg-blueprint` and `--mg-c1` to `--mg-c4`. See [Theming](docs/theming.md#styles).

## 0.15.1

- Anonymous usage counts: `magic-glyphs add` and the local MCP server send the names of icons they add or fetch (nothing else), so the library grows where it is used. Told once on first use; off with `MAGIC_GLYPHS_TELEMETRY=0` or `DO_NOT_TRACK=1`, and always off on CI. The runtime in your app never sends anything.

## 0.15.0

- Lighter by default: `magic-glyphs`, `magic-glyphs/react` and `magic-glyphs/vue` load a 7 KB core (drawing and motion); the sound engine (6 KB) is a separate chunk, loaded when the browser is idle or a sound is first needed. Icons imported one by one carry their own sound (a `q` field), and the table of all 100 built-in sounds (3 KB, `magic-glyphs/audio-sounds`) loads only when a sound is asked for by name. Settings made before it arrives are kept. `sound.names()` and other sound lists are empty until it loads: `await sound.ready()`, `import 'magic-glyphs/audio'`, or use `magic-glyphs/full` for everything in one file as before.
- Script tags: `web/magic-glyphs.core.all.min.js` (core and free icons) fetches `audio.min.js` from the same folder when needed. Minified copies of every web file (`*.min.js`).
- Compact icon data (`mg-c1`): about a third smaller than plain JSON with identical drawings and motion. `register()` reads it, `MagicGlyphs.unpack()` expands it, the free icons ship as `magic-glyphs/icons.compact.json`, and the licence server serves the full library in this form with `?format=compact`.
- Faster rendering: one animation loop for every icon, nothing set up for motion until an icon first plays, `trigger="none"` icons render as plain SVG, and icons scrolled out of view skip drawing while they move. On a page of 500 icons, first render is about 10% faster and animation runs at 57 frames instead of 49 in the same time.
- Solid icons on a page that sets `--mg-bg` paint their details in it instead of masking them, which is cheaper to animate; without it they stay real holes. Masks cover a smaller area.
- Spatial sound: each sound is placed in 3D around the listener with the browser's HRTF panner. It starts where the icon sits on screen (left or right, higher or lower), follows the icon's movement (parts that swing about a pivot sway the sound), and comes closer as the icon grows. New `space` setting (`sound-space`, 0 to 1, default 1); 0 gives the plain stereo of earlier versions. `sound.play()` and `sound.icon()` take `at: [x, y]` to place a sound yourself, and saved icons keep `space` and `move`.
- Movement is applied as one matrix per part and parts that have not moved are skipped, which is quicker in Chrome and Firefox.
- The built-in sounds are stored as data instead of code: the full sound engine is 9 KB instead of 10, and sounds are designed in `tools/sounds-src.js`. `sound.recipe(name)` returns a sound as an icon can carry it.
- Generated component files no longer carry the icon's tags and category, and carry the icon's own sound.

## 0.14.2

- Solid icons cut their inner details (a camera lens, a keyhole, a coin's symbol) as real holes, so they show on dark, coloured and gradient backgrounds with nothing to set. `--mg-bg` is no longer needed; if you set it, the holes are painted that colour as before.

## 0.14.1

- `fill-outline`: keeps the icon's outline, in its own colour, on top of a fill of another colour (set with `--mg-fill`), at every level including full. React and Vue: `fillOutline`.

## 0.14.0

- `match-text`: the icon reads the text around it. It is 1.25em tall, sits on the baseline and takes a line weight that suits the font weight. React and Vue: `matchText`.
- `trigger="parent"`: the icon plays when the button, link or label around it is hovered or focused.
- Two-state icons: `on` switches to a second icon (`on-name`) or style (`on-variant`) with a swap animation, for play/pause, menu/close and like/liked. `toggle` makes the icon a button that flips on click and sends a `change` event. React and Vue: `on`, `onName`, `onVariant`.
- Kits in the command line: `magic-glyphs kits` lists the 46 kits, and `magic-glyphs add --kit ecommerce` adds every icon in one.
- Figma and Framer plugins: browse by kit, match the selected text (size, colour and line weight), replace the selected icon in place, recent icons and favourites. Figma can also put a whole kit on the canvas as one sheet. Canva: browse by kit and recent icons.
- The same words and order of controls everywhere (Show, style, colour, size, line weight), a favourite star on the icon tile, and the Glass style in the Figma plugin.
- magicglyphs.com: favourites and a line weight slider in the icon browser, and a favourite button on every icon page.

## 0.13.0

- Line weight: set `stroke` (1 to 2.5, default 1.75) to match icons to lighter or heavier text, or set `--mg-stroke` in CSS for a whole page. `absolute-stroke` keeps the line the same thickness in pixels at any size. Works in `<magic-glyph>`, React (`stroke`, `absoluteStroke`), Vue and `MagicGlyphs.svg()`; see magicglyphs.com/docs/theming.
- Every export takes it too: `npx magic-glyphs add heart --format swiftui --stroke 1.25` works for SVG, Lottie, GIF, APNG, video, sprite sheets, components and all native formats. The Flutter (`stroke`), Avalonia (`Stroke`), Godot (Line Weight) and Rust (`Style::stroke`) packages take it as a property.
- Icon maker: a line weight slider. The weight is saved with your icon (`w` in the icon data) and used wherever the icon is drawn or exported.
- Figma, Framer and Canva plugins: a line weight picker.
- Switching from Lucide, Feather, Tabler or Iconoir now carries `strokeWidth` and `absoluteStrokeWidth` over instead of dropping them.

## 0.12.0

- 1,117 new icons (13,233 in all), drawn for 46 kits: ready-made sets for one kind of product, each with its own page at magicglyphs.com/kits.
  - **Shops and money:** ecommerce, retail and point of sale, finance, banking and onboarding, insurance, logistics.
  - **Software:** SaaS dashboards, chat and messaging, developer tools, telecom and networks, social and creator tools, gaming.
  - **Health and living:** health, fitness, beauty and salons, kids and parenting, pets, home services, real estate.
  - **Food and travel:** food delivery, restaurant kitchens, hospitality, travel, aviation, maritime, automotive, camping and the outdoors.
  - **Work and public life:** HR, legal, education, government and civic, nonprofits, construction, agriculture, energy and utilities.
  - **Culture and science:** music and audio, photography, books and publishing, events and ticketing, weddings, holidays, sports and scores, science labs, weather and climate, space and astronomy.

## 0.11.2

- Licences are now sold through Polar. `magic-glyphs login` accepts the licence key from a Polar purchase (keys from earlier purchases keep working), and every buy link goes to magicglyphs.com/buy.

## 0.11.1

- Fixes to 13 icons from 0.11.0, found by a new automatic review that renders every icon and checks what a person would actually see:
  - Details that were hidden now show in both styles: steam on `pot-lid-open`, the pad on `bandage-cross`, the olive in `cocktail-glass`, the tick on `combination-lock`.
  - Details that vanished in the solid style now show: `snow-globe-house` snowflakes, `gingerbread-house` dots, `potion-bottle` bubbles, the arm on `vinyl-record-player`, the shine on `tooth-shine`, the front line on `safe-deposit-box` and the ledge on `sari-sari-window`.
  - `cursor-text` no longer swells while it animates.
  - `user-doctor` drops a stethoscope dot that merged into the outline.

## 0.11.0

- 1,001 new icons (12,116 in all).
  - **Message:** the square chat bubble gains new symbols, every symbol now also comes in a round bubble, and there is a new double bubble (`chats-`) for conversations.
  - **The same symbol set on files, folders, calendars, shields, browser windows, clipboards, and circle and square tiles.**
  - **Laundry:** the full care-label system: wash temperatures and dots, hand wash, gentle, bleach, tumble dry and heat levels, line, drip, flat and shade drying, ironing, dry clean A/P/F, wet clean and every "do not" symbol.
  - **Holidays:** Christmas (lights, Santa hat, sleigh, ornaments, snow globes, gingerbread house), Halloween (bat moon, haunted house, potion, skull and crossbones, RIP tombstone), Valentine's Day, Easter, Lunar New Year, Thanksgiving, St Patrick's Day and Mardi Gras.
  - **Charts:** radial, lollipop, step, stacked area, polar, pyramid, Sankey, quadrant, dumbbell, slope, Pareto, Marimekko, regression, peaks and lows, house prices, candlesticks.
  - **Delivery, design, energy, clothing, home and hotel, hand gestures,** user status, keyboard keys, object alignment and layouts, and currency tiles.
  - **Alternate designs** of everyday ideas: food and drink, travel, sports, office, security, science, nature, people and UI.

## 0.10.0

- 1,003 new icons (11,115 in all): new concepts from science, health, food, places and developer tools; Philippine everyday life (jeepney, bahay kubo, tabo, halo-halo, taho, banca and more); a text-editor set (headings 4 to 6, Z to A and numeric sorting, quote marks, nine position icons, font and text search); arrows in diamonds, hexagons and octagons, loading, scan and flowing arrows, fold and unfold; layout actions (autofit, hug, bottom sheet, sidebar and panel open or close, enter, receive, unarchive); AI badges; 16 Chinese characters, 43 hiragana, 46 katakana, Korean and Devanagari letters, and translate icons; and badge versions of everyday icons.
- Fill: give an icon a `value` from 0 to 1 (or a percentage) and it fills to that level, from the bottom, top, left or right, for ratings, progress, charge or storage. A new value eases the fill. Works in `<magic-glyph>`, React, Vue and `MagicGlyphs.svg()`; see magicglyphs.com/docs/fill.

## 0.9.3

- READMEs read without sideways scrolling on npm, GitHub, crates.io and NuGet: wide tables became lists, and long code lines were split.

## 0.9.2

- Icons made with `make_icon` are saved in `./magic-glyphs-icons`, and the CLI and MCP server now load that folder automatically, so they keep working by name in later sessions without setting `MAGIC_GLYPHS_CUSTOM`.
- Docs corrections: which suggested sounds are in the extra sound pack, and what `make_icon` returns.

## 0.9.1

- `migrate_icons` carries props over properly: `size`, `className`, `style` and event handlers are kept; `color` becomes a CSS colour; `title` becomes `label`; MUI `fontSize` becomes a pixel `size`; Phosphor `weight="fill"` and Heroicons `solid` icons become `variant="solid"`. Props with no Magic Glyphs meaning (stroke widths, MUI `sx`, Font Awesome word sizes) are removed and listed.
- `migrate_icons` handles Vue templates (`:size`, `@click`, `style="color: ..."`).
- `suggest_sounds`: "message sent" now suggests sending sounds, not receiving ones.
- Docs: a tutorial for each assistant feature, and one for switching from each supported icon set.

## 0.9.0

The MCP server (`npx -y magic-glyphs-mcp`) goes from 5 tools to 13:

- `make_icon` and `icon_parts`: the icon maker for coding assistants (paid plans). Give an SVG or PNG logo; it is split into numbered parts, and each part can have its own motion, start delay or stay still ("the outer star bounces, the inner star spins"). The icon is saved in your project as JSON, works by name in every tool and the CLI, and comes back with a preview and ready code.
- `preview_icon`: a frame-by-frame picture of any icon's animation, so the assistant can check it.
- `migrate_icons`: switch code from Lucide, Heroicons, react-icons, Font Awesome, Material, Tabler, Phosphor, Feather, Radix or Iconoir. Reports the plan first; changes files only with `write: true`.
- `icons_for_ui`: an icon and a sound for every button, link and menu item in a page.
- `suggest_sounds`: sounds for an action, with why each fits.
- `add_icons`: writes icon files in any format, including GIF, video, sprite sheets and the native formats.
- `licence_status`: your plan and what is available on this computer.
- New module `magic-glyphs/maker` (`tools/maker.js`): the icon maker's motions, SVG reading and PNG tracing, without a browser.
- The icon maker on magicglyphs.com opens icon JSON files, so you can fine-tune an icon your assistant made.
- The hosted server at magicglyphs.com/mcp adds `preview_icon`, `suggest_sounds`, `icons_for_ui` and `migrate_icons` (one file at a time).

## 0.8.16

- Native exports are now built in their real toolchains in CI: SwiftUI, Jetpack Compose, Compose Multiplatform, Flutter, WinUI, Avalonia and .NET MAUI.
- Fixed: SwiftUI output no longer fails to compile with current lottie-ios (`LottieAnimation.from` throws).
- Fixed: .NET MAUI output was missing `using System;`.
- Flutter output imports `widgets.dart` instead of `material.dart`, and creates its audio player only the first time a sound plays.
- WinUI output needs .NET 9 or later (CommunityToolkit.WinUI.Lottie 8.2).

## 0.8.15

- New icons: `redact` (a redaction bar sweeps over a line of text), `human-handoff` (a chat bot hands the conversation to a person) and `sync-conflict` (two versions of a file that need attention). Library: 10,112 icons.
- Fixed: when an icon has more than one knockout layer, each one now hides only the layers drawn before it, so details drawn on top of a knocked-out shape stay visible.

## 0.8.14

- Fixed: in vehicles and other icons with wheels (85 icons, including the free `truck` and `car`), the body's outline no longer shows through the wheels in the outline, duotone and glass styles. Wheels are a new layer kind, `k` ("knockout"), which hides the lines behind it.
- In the browser this is a mask, so it works on any background with nothing to set. Transparent GIF, APNG, PNG and video exports erase the lines behind the wheels; Lottie, native and Rust output fill the wheels with the background colour when you give one (`--background`).
- Older versions draw `k` layers like ordinary shapes, exactly as before, so nothing breaks if your runtime and your icon data are on different versions.

## 0.8.13

- Fixed: `import 'magic-glyphs/all'` failed in Next.js and other bundlers that load it as a CommonJS module ("MagicGlyphs is not defined"). It now works in bundlers and as a script tag.
- Security: the `size` option of `svg()`, the `<magic-glyph>` element and the React and Vue components now accepts only a plain length (a number, or px, em, rem, %), and path data is escaped, so neither can carry markup into the page. Upgrade if you pass user-supplied values to `size`.

## 0.8.12

- The crates.io and NuGet pages now say how to get the full library (10,100+ icons, each in four styles) and link to the licence page, with the same steps as npm: get a licence, then `npx magic-glyphs login YOUR-KEY`. The icon count in these READMEs now updates itself with each release.
- NuGet (`MagicGlyphs.Avalonia`) is published together with npm, JSR and crates.io, so all four carry the same version.

## 0.8.11

- The catalogue lists 10,109 icons (up from 9,339): more for accessibility, logistics, energy, business, manufacturing, agriculture, beauty, religion, emotions, time and AI. Search, `list`, the MCP server and the shadcn registry see all of them; the 120 free icons are unchanged.
- Smaller npm package with a clean licence: the WordPress plugin is no longer inside it. Download it from [magicglyphs.com/downloads/magic-glyphs-wordpress.zip](https://magicglyphs.com/downloads/magic-glyphs-wordpress.zip) or the `wordpress` folder on GitHub. The paid-icon terms are now linked ([magicglyphs.com/docs/terms](https://magicglyphs.com/docs/terms/)) instead of shipped as a second licence file, so the package carries only the MIT licence.
- A Claude Code plugin: the hosted MCP server plus skills that pick the right icon and set up your framework. `/plugin marketplace add lewisjohnvillamor/magicglyphs`, then `/plugin install magic-glyphs@magic-glyphs`.
- npm, JSR and crates.io are now published together from one GitHub workflow, so the three always carry the same version.

## 0.8.10

- Sound moves with the icon: sideways motion sweeps the sound across the stereo field, and rising motion brightens it. New `move` setting (0 to 1, default 1; `sound-move` on the element, `soundOptions.move` in React and Vue). Exported sound files follow the motion too.
- Louder and more even sound: the default master volume is now 0.7 (was 0.5), and 184 sounds that came across quieter than the rest (very short clicks, and bass that phone and laptop speakers cannot play) get a measured lift. `tools/sound-lift.js` works the table out again whenever sounds change.
- 2,113 icons get a sound that matches what they are, from the full set of 528: lock icons lock, info icons give a soft alert, uploads, downloads, copy, undo and save get their own interface sounds, vehicles, machines, weather and animals get theirs, and icons ending in -x, -off or -ban cancel. The library now uses 196 sounds instead of 39. An icon whose sound is in the optional pack carries that sound with it, so it plays the same without the pack. `tools/sound-match.js` holds the rules.
- Vue components written by `add --format vue` now expose `play()`, so a template ref can play the icon from code (as the React components do with `playerRef`).
- `SoundToggle` in Vue with `default-on` now starts switched on in Nuxt and other server-rendered Vue apps (the server dropped the value of its `default` attribute). The element also accepts `default-on`.
- `SoundToggle` in React no longer causes a hydration mismatch in Next.js and other server-rendered apps.

## 0.8.9

- Every type and function in the TypeScript definitions is documented, and each JSR entry point has its own module docs and example.
- JSR releases are published from GitHub Actions, with provenance.
- Flutter package `magic_glyphs` for pub.dev.
- NuGet package `MagicGlyphs.Avalonia`: a `MagicGlyph` control for Avalonia 11 and 12 with the free icons, their motion and sounds.
- Godot 4 add-on (magicglyphs-godot): a `MagicGlyph` node with the free icons, their motion and sounds, for Godot 4.3 and later.

## 0.8.8

- Licence: the package (code, the 120 free icons and the sounds) is now MIT licensed. The paid icons have their own commercial licence (COMMERCIAL-LICENSE.md). The npm, JSR, MCP and Rust packages all use MIT.
- JSR package: `@magicglyphs/magic-glyphs`.

## 0.8.7

- WordPress plugin: a Magic Glyph block with live preview, colour, size, trigger and sound settings; shortcode options for a sound and a colour; licensed GPLv2 or later, ready for the WordPress.org directory.
- README: platform badges.

## 0.8.6

- An optional pack of 428 more sounds (528 in all), in ten families including sci-fi and cartoon: `import pack from 'magic-glyphs/sounds'` then `MagicGlyphs.sound.add(pack)`, or `web/sounds-more.js`. It is a separate 19 KB file, so pages that do not use it stay small. Icons carry the steps of a pack sound they use, so they play it without the pack.
- `sound.add(pack)` and `sound.builtIn(name)`.
- The MCP server's `list_sounds` tool marks which sounds are built in and which need the pack.
- The MCP package carries its MCP Registry name.

## 0.8.5

- 61 new sounds, 100 in all, grouped into eight families: interface, alerts, motion, impacts, nature, musical, game and machines. Every one is level-matched and none clip. `sound.groups()` lists them.
- Your own sounds: `sound-src` on an element (or `soundOptions.src` in React and Vue) plays an audio file; `sound.define(name, { src } | { synth })` adds a named sound; icons can carry their own sound in `S.custom`. Pitch, speed, tone, stereo and delay apply to all of them.
- `sound.steps(name)` gives the tones and noise a built-in sound is made of, to start a design from. `sound.preload(src)` and `sound.check(sound)`.
- The command line tool renders custom sounds to WAV, including WAV audio stored in an icon.
- Install with yarn, pnpm, bun, deno or a CDN script tag; README lists them all.

## 0.8.4

- 40 new drawings that fill gaps against other popular icon sets: RSS, air vent, wall lamp, utility pole, parking meter, videotape, wallet with cards, hiking stick, stretcher, treadmill, circuit board, NAS server, robot arm, laser, spreadsheet file, admin user, concave and convex lenses, theater masks, gender symbols, electric guitar, vocal mic, tally marks, tic-tac-toe, heart handshake, hand with coins, modern house, train track, electric truck, baggage claim, pool ladder, sundae, three regional globes, wrench and screwdriver, ID lanyard, sun with snow and dimmed sun.

## 0.8.3

- 40 new drawings: paraglider, jetpack, hovercraft, tandem, rickshaw, tuk-tuk, raft, tugboat, catamaran, dinghy, porthole, astrolabe, orrery, planetarium, nebula, supernova, aurora, spacesuit, seismograph, barometer, anemometer, icicle, avalanche, geyser, canyon, cliff, dune, reef, lagoon, tidepool, driftwood, pebbles, stalactite, gemstone, trilobite, amber, geode, doubloon, eyepatch and spyglass.

## 0.8.2

- The full library grows to 7,000 icons: 358 new drawings (animals, food and drink, instruments, zodiac signs, logic gates and circuit symbols, design tools, safety signs, toys, beach, farm and more) and badge variants (plus, minus, check, x, alert, lock, search, edit, sparkle) of about 300 more icons, each with its own motion and sound.
- Repository link points to github.com/lewisjohnvillamor/magicglyphs.

## 0.8.0

- **Animated images and video** for places that cannot run code (email, slides, Canva, Notion, Slack and Discord emoji, social posts): `--format gif`, `apng`, `webm` and `mp4`. Video carries the icon's sound. Drawn without a browser or native modules; video uses ffmpeg when installed. Also in the icon maker.
- **New platforms:** `--format qml` (Qt Quick), `avalonia`, `maui`, `godot`, `unity`, `compose-multiplatform`, `rust` and `spritesheet`. Qt, Avalonia, Godot and Rust draw the icon's own vectors with its motion pre-computed, with no extra libraries.
- **Rust crate** `magic-glyphs`: the free icons, their motion and the SVG at any moment of it. No dependencies.
- **Figma plugin**: search, then insert icons as vectors or animated GIFs.
- **Import single free icons:** `import heart from 'magic-glyphs/icons/heart'`; `register()` accepts one icon, so a bundle holds only the icons you use.
- 24 new icons, including bomb, recycle, sword, biohazard, university, sticker, languages, unplug, test tubes and tickets.
- Guides for Solid, Qwik, Preact, Lit, Angular, Alpine.js, htmx, Remix, SvelteKit, Laravel, Django, Rails, Electron, Ionic, Webflow, Framer, Wix, Squarespace and Ghost.

## 0.7.2

- The command line tool no longer starts other programs: `buy` prints the link instead of opening a browser. Removes shell access from the package.

## 0.7.1

- Native app components: `--format react-native`, `swiftui`, `compose`, `flutter`, `winui`.
- `sound="off"` keeps an individual icon silent even when sound is on for the page.
- Loading the script twice reuses the first copy (fixes the Shopify snippet, which loaded once per icon).
- WordPress plugin: sound attribute and a `[magic_glyphs_sound_toggle]` shortcode.
- Six icons moved to the right category; README, keywords and platform guides updated.

## 0.7.0

- Icon maker on the website: upload SVG or PNG/JPG (traced), remix library icons, choose motion, shape sound, export to every format; saves your work in the browser.
- Sound you can shape per icon: volume, pitch, speed, tone, stereo and timing; all sounds levelled to the same loudness; impact sounds timed to the motion.
- Mute switch for visitors: `<magic-glyphs-sound-toggle>`, `SoundToggle` for React and Vue.
- Native app components: `--format react-native`, `swiftui`, `compose`, `flutter`, `winui`; sounds as `.wav` with `--sound` or `--format wav`.
- Official shadcn registry: `npx magic-glyphs shadcn`, then `npx shadcn add @magic-glyphs/<icon>`.
- Your own icons in the CLI and MCP server with `--from` and `MAGIC_GLYPHS_CUSTOM`.
- Typed React and Vue components in TypeScript projects; `'use client'` for Next.js.
- Device limits and build keys for licences; `npx magic-glyphs update`, `buy`, `--version`.

## 0.6.2

- Fixes paid login (0.6.1 shipped the wrong public key).
