// Builds src/component.ts: the source of the Framer code component the plugin adds to a project.
// The component carries the Magic Glyphs runtime inside it, so a published Framer site needs nothing else.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { minifySync } = require(process.env.ROLLDOWN || 'rolldown/experimental');
// the AI chat and share-link code are the website's own files, copied here so the plugin draws exactly like the icon maker
const WEB = process.env.MG_WEB || '../web/src/scripts';
if (fs.existsSync(WEB)) for (const f of ['ai-motion.js', 'draw-pad.js', 'share.js']) fs.copyFileSync(WEB + '/' + f, 'src/shared/' + f);
const runtimePath = process.env.MG_RUNTIME || 'node_modules/magic-glyphs/web/runtime.js';
const version = JSON.parse(fs.readFileSync(runtimePath.replace(/web\/runtime\.js$/, 'package.json'), 'utf8')).version;
const runtime = minifySync('runtime.js', fs.readFileSync(runtimePath, 'utf8')).code;

const component = `// Magic Glyphs for Framer, runtime ${version}. Added by the Magic Glyphs plugin; edit icons with the plugin, not here.
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

// The Magic Glyphs runtime (MIT), inlined so the published site needs no other file.
const MG: any = (() => {
    const module: any = { exports: {} }
    ;(function (this: any) {
        ${runtime}
    }).call(typeof globalThis !== "undefined" ? globalThis : {})
    return module.exports
})()

type Props = { state: string; icon: string; variant: string; color: string; stroke: number; fill: boolean; level: number; from: string; fillColor: string; keepOutline: boolean; trigger: string; gap: number; sound: boolean; volume: number; space: number; style?: React.CSSProperties }

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 64
 * @framerIntrinsicHeight 64
 */
export default function MagicGlyph(props: Props) {
    const { state, icon, variant, color, stroke, fill, level, from, fillColor, keepOutline, trigger, gap, sound, volume, space, style } = props
    const ref = React.useRef<HTMLSpanElement>(null)
    const player = React.useRef<any>(null)
    const name = React.useMemo(() => {
        try {
            const data = JSON.parse(icon)
            MG.register([data])
            return data.n as string
        } catch {
            return ""
        }
    }, [icon])
    // fill: the icon fills to a level (a rating, a battery, progress); keepOutline draws the outline in Colour over a fill in Fill colour
    const html = React.useMemo(
        () => (name ? MG.svg(name, { style: variant, state: state === "none" ? null : state, size: "100%", stroke: stroke || 2, ...(fill ? { value: Math.max(0, Math.min(100, level)) / 100, from, outline: keepOutline } : {}) }) : ""),
        [name, state, variant, stroke, fill, level, from, keepOutline]
    )
    React.useEffect(() => {
        if (!ref.current || !name) return
        // live state: waiting, working, done or failed (bind it to a variable or a component variant)
        if (state && state !== "none") {
            const el = ref.current
            player.current = MG.attach(el, name)
            MG.live(el, state, name)
            return () => MG.live(el, null)
        }
        player.current = MG.attach(ref.current, name)
        if (trigger === "appear") player.current.play()
        // loop: plays again and again with a pause between (the sound plays only the first time)
        if (trigger === "loop") {
            const p = player.current
            p.play()
            const t = setInterval(() => p.play(true), Math.max(300, gap || 1100))
            return () => clearInterval(t)
        }
        if (trigger === "view" && typeof IntersectionObserver !== "undefined") {
            const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && player.current && player.current.play()))
            io.observe(ref.current)
            return () => io.disconnect()
        }
    }, [html, trigger, name, gap, state])
    const play = () => player.current && player.current.play()
    if (!name) return <div style={{ ...style, display: "grid", placeItems: "center", fontSize: 11, color: "#999" }}>Pick an icon in the Magic Glyphs plugin</div>
    return (
        <span
            ref={ref}
            {...(sound ? { sound: "", "sound-volume": String(volume), "sound-space": String(space) } : {})}
            style={{ ...style, display: "flex", width: "100%", height: "100%", color, ...(fill && fillColor ? ({ "--mg-fill": fillColor } as React.CSSProperties) : {}) }}
            onMouseEnter={trigger === "hover" ? play : undefined}
            onClick={trigger === "hover" || trigger === "click" ? play : undefined}
            dangerouslySetInnerHTML={{ __html: html }}
        />
    )
}

MagicGlyph.defaultProps = { state: "none", icon: "", variant: "outline", color: "#1d1d1f", stroke: 2, fill: false, level: 60, from: "bottom", fillColor: "#30a46c", keepOutline: true, trigger: "hover", gap: 1100, sound: false, volume: 1, space: 1 }

addPropertyControls(MagicGlyph, {
    variant: { type: ControlType.Enum, title: "Style", options: ["outline",  "solid",  "duotone",  "glass",  "tile",  "offset",  "gradient",  "neon",  "dashed",  "multicolor",  "sticker",  "sketch",  "3d",  "clay",  "glitch",  "halftone",  "hatched",  "inline",  "metallic",  "holographic",  "blueprint",  "badge",  "paper",  "pixel",  "isometric",  "emboss",  "chalk",  "stamp"], optionTitles: ["Outline",  "Solid",  "Duotone",  "Glass",  "Tile",  "Offset",  "Gradient",  "Neon",  "Dashed",  "Multicolour",  "Sticker",  "Sketch",  "3D",  "Clay",  "Glitch",  "Halftone",  "Hatched",  "Inline",  "Metallic",  "Holographic",  "Blueprint",  "Badge",  "Paper cut",  "Pixel",  "Isometric",  "Emboss",  "Chalk",  "Stamp"] },
    color: { type: ControlType.Color, title: "Colour" },
    stroke: { type: ControlType.Number, title: "Line weight", min: 1, max: 2.5, step: 0.25, displayStepper: true },
    fill: { type: ControlType.Boolean, title: "Fill", enabledTitle: "On", disabledTitle: "Off" },
    level: { type: ControlType.Number, title: "Level", min: 0, max: 100, step: 1, unit: "%", hidden: (p: Props) => !p.fill },
    from: { type: ControlType.Enum, title: "Fills from", options: ["bottom", "top", "left", "right"], optionTitles: ["Bottom", "Top", "Left", "Right"], hidden: (p: Props) => !p.fill },
    fillColor: { type: ControlType.Color, title: "Fill colour", hidden: (p: Props) => !p.fill },
    keepOutline: { type: ControlType.Boolean, title: "Outline", enabledTitle: "Keep", disabledTitle: "Cover", hidden: (p: Props) => !p.fill },
    state: { type: ControlType.Enum, title: "Live state", options: ["none", "waiting", "working", "done", "failed"], optionTitles: ["Off", "Waiting", "Working", "Done", "Failed"] },
    trigger: { type: ControlType.Enum, title: "Plays on", options: ["hover", "click", "appear", "view", "loop", "none"], optionTitles: ["Hover", "Click", "Appear", "Scroll into view", "Loop (autoplay)", "Never (still)"] },
    gap: { type: ControlType.Number, title: "Pause", min: 300, max: 5000, step: 100, unit: "ms", hidden: (p: Props) => p.trigger !== "loop" },
    sound: { type: ControlType.Boolean, title: "Sound", enabledTitle: "On", disabledTitle: "Off" },
    volume: { type: ControlType.Number, title: "Volume", min: 0, max: 2, step: 0.1, hidden: (p: Props) => !p.sound },
    // spatial sound: 0 plays in the middle, 1 places the sound where the icon sits on the page (left, right, near, far)
    space: { type: ControlType.Number, title: "Space", min: 0, max: 1, step: 0.1, hidden: (p: Props) => !p.sound },
    icon: { type: ControlType.String, title: "Icon data", displayTextArea: true, hidden: () => true },
})
`;
fs.writeFileSync('src/component.ts', `// Generated by scripts/gen-component.mjs. Do not edit.\nexport const COMPONENT_FILE = "MagicGlyph.tsx"\nexport const COMPONENT_VERSION = ${JSON.stringify(version)}\nexport const COMPONENT_SOURCE = ${JSON.stringify(component)}\n`);
console.log('component source:', (component.length / 1024).toFixed(1), 'KB, runtime', version);
