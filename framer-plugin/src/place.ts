import { framer } from "@framer/plugin"
import MG from "magic-glyphs"
import { COMPONENT_FILE, COMPONENT_SOURCE, COMPONENT_VERSION } from "./component"

export type IconData = { n: string } & Record<string, unknown>
export type Look = { style: string; color: string; weight: number; trigger: string; sound: boolean; px: number }

// The animated icon is a code component kept in the user's project. Create it once, and refresh it when the runtime moves on.
export async function componentURL(): Promise<string> {
    const stamp = "runtime " + COMPONENT_VERSION + "."
    const files = await framer.getCodeFiles()
    let file = files.find((f) => f.name === COMPONENT_FILE || f.path.endsWith("/" + COMPONENT_FILE))
    if (!file) file = await framer.createCodeFile(COMPONENT_FILE, COMPONENT_SOURCE)
    else if (!file.content.includes(stamp)) file = await file.setFileContent(COMPONENT_SOURCE)
    for (let i = 0; i < 12; i++) {
        const ex = file.exports.find((e) => e.type === "component")
        if (ex && ex.type === "component") return ex.insertURL
        await new Promise((r) => setTimeout(r, 400)) // Framer compiles the file before it lists what it exports
        const again = await framer.getCodeFile(file.id)
        if (again) file = again
    }
    throw new Error("Framer has not finished preparing the component. Please try again in a moment.")
}

// a plain SVG of any registered icon, in the colour and weight chosen
export function staticSVG(ic: IconData, look: Look): string {
    MG.register([ic] as never)
    return MG.svg(ic.n, { style: look.style as never, size: look.px === 64 ? 24 : look.px, stroke: look.weight })
        .replace(/ style="stroke-width:[^"]*"/, "")
        .replace(/currentColor/g, look.color)
        .replace(/var\(--mg-bg,#fff\)/g, "#ffffff")
}

// puts an icon on the canvas: as the animated component, or as a static SVG layer
export async function place(ic: IconData, title: string, look: Look, kind: "animated" | "svg") {
    if (kind === "svg") return framer.addSVG({ svg: staticSVG(ic, look), name: title + ".svg" })
    const url = await componentURL()
    await framer.addComponentInstance({
        url,
        attributes: { name: title, width: look.px + "px", height: look.px + "px", controls: { icon: JSON.stringify(ic), variant: look.style, color: look.color, stroke: look.weight, trigger: look.trigger, sound: look.sound, volume: 1 } } as never,
    })
}

// the Founders price runs until 11 January 2027; after that the plans show their full price
export const FOUNDERS = Date.now() < Date.parse("2027-01-12T11:59:00Z")
export const BUY = "https://magicglyphs.com/buy/personal/"
