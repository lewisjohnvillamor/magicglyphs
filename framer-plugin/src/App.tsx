import { framer, isComponentInstanceNode, isTextNode, useIsAllowedTo } from "@framer/plugin"
import MG from "magic-glyphs"
import { useEffect, useMemo, useRef, useState } from "react"
import "./App.css"
import { COMPONENT_FILE, COMPONENT_SOURCE, COMPONENT_VERSION } from "./component"

const API = "https://api.magicglyphs.com"
const BUY = "https://magicglyphs.com/buy"
const PAGE = 60
const STYLES = ["outline", "solid", "duotone", "glass"] as const
type Style = (typeof STYLES)[number]
type Item = { name: string; title: string; text: string; free: boolean }
type Kit = { slug: string; title: string; icons: string[] }
// what is selected on the canvas: a Magic Glyphs icon can be replaced, a text layer can be matched
type Picked = { glyph: { id: string; name: string; controls: Record<string, unknown> } | null; text: { size: number | null; weight: number | null; color: string | null } | null }
const list = (k: string): string[] => {
    try {
        const v = JSON.parse(localStorage.getItem(k) || "[]")
        return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []
    } catch {
        return []
    }
}
// the line weight that suits a font weight (the same table the library's match-text uses)
const weightFor = (fw: number) => (fw <= 300 ? 1.25 : fw <= 400 ? 1.5 : fw <= 500 ? 1.75 : fw <= 600 ? 2 : fw <= 700 ? 2.25 : 2.5)
type IconData = { n: string } & Record<string, unknown>

framer.showUI({ position: "top right", width: 320, height: 620, minWidth: 300, minHeight: 420, resizable: true })

const store = {
    get: (k: string) => {
        try {
            return localStorage.getItem(k) || ""
        } catch {
            return ""
        }
    },
    set: (k: string, v: string) => {
        try {
            if (v) localStorage.setItem(k, v)
            else localStorage.removeItem(k)
        } catch {
            /* storage can be blocked; the key then lasts for this session only */
        }
    },
}

const cache = new Map<string, IconData>()
async function loadIcon(name: string, key: string): Promise<IconData> {
    const hit = cache.get(name)
    if (hit) return hit
    const r = await fetch(API + "/r/" + name + ".json", key ? { headers: { authorization: "Bearer " + key } } : undefined)
    if (r.status === 401 || r.status === 403) throw new Error("locked")
    if (!r.ok) throw new Error("That icon could not be loaded. Please try again.")
    const d = await r.json()
    const m = String(d.files[0].content).match(/register\((\[.*?\])\);/s)
    if (!m) throw new Error("That icon could not be read.")
    const ic = JSON.parse(m[1])[0] as IconData
    cache.set(name, ic)
    return ic
}

// The animated icon is a code component kept in the user's project. Create it once, and refresh it when the runtime moves on.
async function componentURL(): Promise<string> {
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

export function App() {
    const [items, setItems] = useState<Item[] | null>(null)
    const [failed, setFailed] = useState(false)
    const [q, setQ] = useState("")
    const [freeOnly, setFreeOnly] = useState(false)
    const [limit, setLimit] = useState(PAGE)
    const [sel, setSel] = useState<Item | null>(null)
    const [style, setStyle] = useState<Style>("outline")
    const [color, setColor] = useState("#1d1d1f")
    const [trigger, setTrigger] = useState("hover")
    const [weight, setWeight] = useState(1.75)
    const [px, setPx] = useState(64)
    const [kits, setKits] = useState<Kit[]>([])
    const [show, setShow] = useState("") // "", "*fav", "*recent" or a kit's slug
    const [favs, setFavs] = useState<string[]>(() => list("mg-favs"))
    const [recent, setRecent] = useState<string[]>(() => list("mg-recent"))
    const [picked, setPicked] = useState<Picked>({ glyph: null, text: null })
    const [sound, setSound] = useState(false)
    const [key, setKey] = useState(() => store.get("mg-key"))
    const [showKey, setShowKey] = useState(false)
    const [keyDraft, setKeyDraft] = useState("")
    const [keyMsg, setKeyMsg] = useState("")
    const [busy, setBusy] = useState("")
    const [preview, setPreview] = useState("")
    const stage = useRef<HTMLSpanElement>(null)
    const canComponent = useIsAllowedTo("addComponentInstance", "createCodeFile")
    const canSVG = useIsAllowedTo("addSVG")

    useEffect(() => {
        fetch(API + "/r/registry.json")
            .then((r) => r.json())
            .then((d) =>
                setItems(
                    (d.items || []).map((x: { name: string; title?: string; description?: string; meta?: { free?: boolean } }) => ({
                        name: x.name,
                        title: (x.title || x.name).replace(/ glyph$/, ""),
                        text: (x.name + " " + (x.description || "")).toLowerCase(),
                        free: !!(x.meta && x.meta.free),
                    }))
                )
            )
            .catch(() => setFailed(true))
    }, [])

    useEffect(() => {
        fetch(API + "/v1/kits.json")
            .then((r) => (r.ok ? r.json() : []))
            .then((d) => setKits(Array.isArray(d) ? d : []))
            .catch(() => undefined)
    }, [])

    // follow the canvas selection
    useEffect(
        () =>
            framer.subscribeToSelection((nodes) => {
                const n = nodes.length === 1 ? nodes[0] : null
                let glyph: Picked["glyph"] = null
                let text: Picked["text"] = null
                if (n && isComponentInstanceNode(n)) {
                    const c = (n.controls || {}) as Record<string, unknown>
                    try {
                        const d = typeof c.icon === "string" && c.icon ? JSON.parse(c.icon) : null
                        if (d && typeof d.n === "string" && Array.isArray(d.L)) glyph = { id: n.id, name: d.n, controls: c }
                    } catch {
                        glyph = null
                    }
                } else if (n && isTextNode(n)) {
                    const st = n.inlineTextStyle
                    const size = st ? parseFloat(String(st.fontSize)) : NaN
                    const fw = (n.font && n.font.weight) || (st && st.font && st.font.weight) || null
                    const col = st && typeof st.color === "string" ? st.color : null
                    text = { size: size > 0 ? size : null, weight: typeof fw === "number" ? fw : null, color: col && /^#[0-9a-f]{6}$/i.test(col) ? col : null }
                }
                setPicked({ glyph, text })
            }),
        []
    )

    const found = useMemo(() => {
        if (!items) return []
        const words = q.toLowerCase().split(/\s+/).filter(Boolean)
        // the menu narrows the list to favourites, recent icons or one kit, in that list's own order
        const pick = show === "*fav" ? favs : show === "*recent" ? recent : show ? (kits.find((k) => k.slug === show) || { icons: [] }).icons : null
        if (pick) {
            const by = new Map(items.map((i) => [i.name, i]))
            return pick.map((n) => by.get(n)).filter((i): i is Item => !!i && (!freeOnly || i.free) && words.every((w) => i.text.includes(w)))
        }
        const list = items.filter((i) => (!freeOnly || i.free) && words.every((w) => i.text.includes(w)))
        // exact and prefix name matches first, then free icons, so the best guess is at the top
        const rank = (i: Item) => (words.length && i.name === words.join("-") ? 0 : words.length && i.name.startsWith(words[0]) ? 1 : 2) * 2 + (i.free ? 0 : 1)
        return list.sort((a, b) => rank(a) - rank(b))
    }, [items, q, freeOnly, show, kits, favs, recent])

    const locked = !!sel && !sel.free && !key

    // live preview of the chosen icon in the chosen style
    useEffect(() => {
        setPreview("")
        if (!sel || locked) return
        let live = true
        loadIcon(sel.name, key)
            .then((ic) => {
                if (!live) return
                MG.register([ic] as never)
                setPreview(MG.svg(ic.n, { style, size: 72, stroke: weight }))
            })
            .catch((e: Error) => {
                if (!live) return
                if (e.message === "locked") {
                    setKey("")
                    store.set("mg-key", "")
                    setShowKey(true)
                    setKeyMsg("That licence key is no longer valid. Please enter it again.")
                } else framer.notify(e.message, { variant: "error" })
            })
        return () => {
            live = false
        }
    }, [sel, style, key, locked, weight])

    useEffect(() => {
        if (!preview || !stage.current || !sel) return
        const p = MG.attach(stage.current, sel.name)
        p.play()
    }, [preview, sel])

    const unlock = async () => {
        let k = keyDraft.trim()
        if (!k) return
        setKeyMsg("Checking…")
        try {
            // the key on a purchase email is swapped for a signed Magic Glyphs key first
            if (!/^MG1\./.test(k)) {
                const g = await fetch(API + "/v1/redeem", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ licence_key: k }) })
                const gd = await g.json()
                if (!g.ok || !gd.key) return setKeyMsg(gd.error || "That key was not accepted.")
                k = gd.key
            }
            const r = await fetch(API + "/v1/licence", { headers: { authorization: "Bearer " + k } })
            const d = await r.json()
            if (!r.ok) return setKeyMsg(d.error || "That key was not accepted.")
            setKey(k)
            store.set("mg-key", k)
            setKeyDraft("")
            setKeyMsg("")
            setShowKey(false)
            framer.notify("Full library unlocked.", { variant: "success" })
        } catch {
            setKeyMsg("The licence server could not be reached. Please try again.")
        }
    }
    const forget = () => {
        setKey("")
        store.set("mg-key", "")
        cache.clear()
        setShowKey(false)
    }

    const fav = (name: string) => {
        const next = favs.includes(name) ? favs.filter((n) => n !== name) : [name, ...favs].slice(0, 500)
        setFavs(next)
        store.set("mg-favs", JSON.stringify(next))
    }
    const used = (name: string) => {
        const next = [name, ...recent.filter((n) => n !== name)].slice(0, 36)
        setRecent(next)
        store.set("mg-recent", JSON.stringify(next))
    }
    const matchText = () => {
        const t = picked.text
        if (!t) return
        if (t.weight) setWeight(weightFor(t.weight))
        if (t.size) setPx(Math.max(8, Math.min(512, Math.round(t.size * 1.25))))
        if (t.color) setColor(t.color)
        framer.notify(t.size || t.weight ? "Matched the selected text" + (t.size ? ": " + Math.round(t.size * 1.25) + " px" : "") + (t.weight ? ", line " + weightFor(t.weight) : "") + "." : "This text has no size or weight to read. Give it a text style first.", { variant: t.size || t.weight ? "success" : "info" })
    }

    const insert = async (kind: "animated" | "svg") => {
        if (!sel || busy) return
        setBusy(kind)
        try {
            const ic = await loadIcon(sel.name, key)
            used(sel.name)
            // with a Magic Glyphs icon selected, swap the drawing and keep everything else: size, place, colour, weight, trigger
            if (kind === "animated" && picked.glyph) {
                await framer.setAttributes(picked.glyph.id, { name: sel.title, controls: { ...picked.glyph.controls, icon: JSON.stringify(ic) } } as never)
                framer.notify("Replaced with " + sel.title + ".", { variant: "success" })
                return
            }
            if (kind === "svg") {
                MG.register([ic] as never)
                const svg = MG.svg(ic.n, { style, size: px === 64 ? 24 : px, stroke: weight }).replace(/ style="stroke-width:[^"]*"/, "").replace(/currentColor/g, color).replace(/var\(--mg-bg,#fff\)/g, "#ffffff")
                await framer.addSVG({ svg, name: sel.title + ".svg" })
            } else {
                const url = await componentURL()
                await framer.addComponentInstance({
                    url,
                    attributes: { name: sel.title, width: px + "px", height: px + "px", controls: { icon: JSON.stringify(ic), variant: style, color, stroke: weight, trigger, sound, volume: 1 } } as never,
                })
            }
            framer.notify(sel.title + " added.", { variant: "success" })
        } catch (e) {
            framer.notify(e instanceof Error && e.message !== "locked" ? e.message : "This icon needs a licence key.", { variant: "error" })
        } finally {
            setBusy("")
        }
    }

    const shown = found.slice(0, limit)
    return (
        <main>
            <div className="bar">
                <input
                    type="search"
                    placeholder={items ? "Search " + items.length.toLocaleString("en") + " icons" : "Search icons"}
                    value={q}
                    autoFocus
                    onChange={(e) => {
                        setQ(e.target.value)
                        setLimit(PAGE)
                    }}
                />
                <div className="row">
                    <div className="seg" role="group" aria-label="Which icons to show">
                        <button className={!freeOnly ? "on" : ""} onClick={() => setFreeOnly(false)}>All</button>
                        <button className={freeOnly ? "on" : ""} onClick={() => setFreeOnly(true)}>Free</button>
                    </div>
                    <button className="link" onClick={() => setShowKey(!showKey)}>{key ? "Pro · manage" : "Licence key"}</button>
                </div>
                <div className="row">
                    <select className="kit" aria-label="Show" value={show} onChange={(e) => { setShow(e.target.value); setLimit(PAGE) }}>
                        <option value="">All icons</option>
                        <option value="*fav">★ Favourites</option>
                        <option value="*recent">Recent</option>
                        {kits.map((k) => <option key={k.slug} value={k.slug}>{k.title}</option>)}
                    </select>
                    <button disabled={!picked.text} title={picked.text ? "Use the selected text's size, colour and weight" : "Select a text layer first"} onClick={matchText}>Match text</button>
                </div>
                {showKey && (
                    <div className="key">
                        {key ? (
                            <>
                                <p>The full library is unlocked on this computer.</p>
                                <button onClick={forget}>Remove key</button>
                            </>
                        ) : (
                            <>
                                <input type="text" placeholder="Key from your purchase email" value={keyDraft} onChange={(e) => setKeyDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && unlock()} />
                                <button className="framer-button-primary" onClick={unlock}>Unlock</button>
                                <p>{keyMsg || <>120 icons are free. A licence unlocks the rest. <a href={BUY} target="_blank" rel="noreferrer">Get a licence</a></>}</p>
                            </>
                        )}
                    </div>
                )}
            </div>

            <div className="grid-wrap" onScroll={(e) => {
                const el = e.currentTarget
                if (el.scrollTop + el.clientHeight > el.scrollHeight - 200 && limit < found.length) setLimit(limit + PAGE)
            }}>
                {failed && <p className="note">The icon list could not be loaded. Check your connection and reopen the plugin.</p>}
                {!items && !failed && <p className="note">Loading icons…</p>}
                {items && !found.length && <p className="note">{show === "*fav" && !q ? "No favourites yet. Press the star on an icon." : show === "*recent" && !q ? "Icons you insert show up here." : "No icons match" + (q ? " “" + q + "”" : "") + "."}</p>}
                <div className="grid">
                    {shown.map((i) => (
                        <button key={i.name} className={"tile" + (sel && sel.name === i.name ? " on" : "")} title={i.title} aria-label={i.title + (i.free ? "" : ", needs a licence")} onClick={() => setSel(i)}>
                            <span className={"thumb" + (i.free ? " wide" : "")}>
                                <img src={API + "/v1/canva/thumb/" + i.name} alt="" loading="lazy" draggable={false} />
                            </span>
                            {!i.free && !key && <span className="pro">Pro</span>}
                            <span className={"fav" + (favs.includes(i.name) ? " on" : "")} role="button" tabIndex={0} title="Favourite" aria-label={"Favourite " + i.title} aria-pressed={favs.includes(i.name)}
                                onClick={(e) => { e.stopPropagation(); fav(i.name) }}
                                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fav(i.name) } }}>★</span>
                        </button>
                    ))}
                </div>
            </div>

            {sel && (
                <div className="panel">
                    <div className="head">
                        <span className="stage" ref={stage} style={{ color }} onMouseEnter={() => stage.current && preview && MG.attach(stage.current, sel.name).play()} dangerouslySetInnerHTML={{ __html: preview }} />
                        <div className="meta">
                            <strong>{sel.title}</strong>
                            <span>{sel.free ? "Free" : key ? "Pro" : "Needs a licence"}</span>
                        </div>
                        <button className="link" aria-label="Close" onClick={() => setSel(null)}>✕</button>
                    </div>
                    {locked ? (
                        <>
                            <p className="note left">This icon is part of the full library.</p>
                            <div className="row">
                                <button onClick={() => setShowKey(true)}>I have a key</button>
                                <a className="btn framer-button-primary" href={BUY} target="_blank" rel="noreferrer">Get a licence</a>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="seg full" role="group" aria-label="Style">
                                {STYLES.map((s) => (
                                    <button key={s} className={style === s ? "on" : ""} onClick={() => setStyle(s)}>{s[0].toUpperCase() + s.slice(1)}</button>
                                ))}
                            </div>
                            <div className="row">
                                <label className="field">Colour<input type="color" value={color} onChange={(e) => setColor(e.target.value)} /></label>
                                <label className="field">Plays on
                                    <select value={trigger} onChange={(e) => setTrigger(e.target.value)}>
                                        <option value="hover">Hover</option>
                                        <option value="click">Click</option>
                                        <option value="appear">Appear</option>
                                        <option value="view">Scroll into view</option>
                                        <option value="none">Never (still)</option>
                                    </select>
                                </label>
                            </div>
                            <div className="row">
                                <label className="field">Line weight
                                    <select value={weight} onChange={(e) => setWeight(+e.target.value)}>
                                        {[1, 1.25, 1.5, 1.75, 2, 2.25, 2.5].map((w) => <option key={w} value={w}>{w === 1.75 ? "1.75 (standard)" : w}</option>)}
                                    </select>
                                </label>
                            </div>
                            <label className="field check"><input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />Play the icon's sound too</label>
                            <button className="framer-button-primary" disabled={!canComponent || !!busy} title={canComponent ? undefined : "You need edit access to this project"} onClick={() => insert("animated")}>
                                {busy === "animated" ? "Adding…" : picked.glyph ? "Replace " + picked.glyph.name : "Insert animated icon"}
                            </button>
                            <button disabled={!canSVG || !!busy} onClick={() => insert("svg")}>{busy === "svg" ? "Adding…" : "Insert as static SVG"}</button>
                        </>
                    )}
                </div>
            )}
        </main>
    )
}
