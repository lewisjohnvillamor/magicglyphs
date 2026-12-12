import { framer, useIsAllowedTo } from "@framer/plugin"
import MG from "magic-glyphs"
import { useEffect, useRef, useState } from "react"
import { askModel, chatBrief, cleanReply, DRAW_SOUNDS, movePivots, polish, PROVIDERS, reviewBrief, type Brief, type Motion, type Reply, type Shape } from "./shared/ai-motion.js"
import { shapeD } from "./shared/draw-pad.js"
import { readShare } from "./shared/share.js"
import { place, type IconData, type Look } from "./place"

// Pro tools in Framer: the AI draws and animates a new icon with the person's own AI key, and icons made in the
// icon maker come in through their share link. The AI key goes from this panel straight to the provider; it is never sent to Magic Glyphs.

type Cur = { ic: IconData; shapes: Shape[] | null }
type Line = { who: "me" | "ai" | "err" | "note"; text: string; tag?: string; picks?: Reply[] }
const MAKER = "https://magicglyphs.com/maker/"
const r2 = (v: number) => Math.round(v * 100) / 100
const ls = {
    get: (k: string) => { try { return localStorage.getItem(k) || "" } catch { return "" } },
    set: (k: string, v: string) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k) } catch { /* blocked storage: this session only */ } },
}
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40)
const title = (n: string) => (n || "my-icon").replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())
const VERSIONS = ["Version 1 of 3: stay close to the house-style examples.", "Version 2 of 3: a bolder, simpler silhouette with fewer shapes.", "Version 3 of 3: a different take on the subject, such as another angle or arrangement."]
const TIPS = ["A paper plane that takes off", "A piggy bank that drops a coin in", "A bell that rings, then settles"]

// an icon from shapes and motion, the same shape the icon maker exports
function iconFrom(shapes: Shape[], details: boolean[] | null, A: Motion[], sound: string, name: string): IconData {
    return { n: name || "my-icon", c: "custom", t: "", s: sound || "pop", L: shapes.map((x, i) => ({ i: "p" + i, k: details && details[i] ? "i" : "c", p: [{ d: shapeD(x) }] })), A }
}
// a path's box on the 24 grid, measured by the browser
function boxOfPath(d: string): number[] {
    const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg")
    s.setAttribute("width", "0"); s.setAttribute("height", "0"); s.style.position = "absolute"; document.body.appendChild(s)
    try { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p); const b = p.getBBox(); return [r2(b.x), r2(b.y), r2(b.x + b.width), r2(b.y + b.height)] } catch { return [2, 2, 22, 22] } finally { s.remove() }
}
// the drawing as a picture for the model's second look: black lines on white, 512 px for the 24 units
function picture(shapes: Shape[]): Promise<string> {
    return new Promise((done) => {
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="512" height="512"><rect width="24" height="24" fill="#fff"/><g fill="none" stroke="#111" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + shapes.map((x) => '<path d="' + shapeD(x) + '"/>').join("") + "</g></svg>"
        const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })), img = new Image()
        img.onload = () => { try { const c = document.createElement("canvas"); c.width = c.height = 512; c.getContext("2d")!.drawImage(img, 0, 0); done(c.toDataURL("image/png").split(",")[1]) } catch { done("") } URL.revokeObjectURL(url) }
        img.onerror = () => { URL.revokeObjectURL(url); done("") }
        img.src = url
    })
}
const thumb = (shapes: Shape[]) => '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + shapes.map((x) => '<path d="' + shapeD(x) + '"/>').join("") + "</svg>"

export function Create({ look, setLook }: { look: Look; setLook: (l: Look) => void }) {
    const [cur, setCur] = useState<Cur | null>(null)
    const [steps, setSteps] = useState<(Cur | null)[]>([])
    const [log, setLog] = useState<Line[]>([])
    const [talk, setTalk] = useState<{ me: string; ai: string }[]>([])
    const [ask, setAsk] = useState("")
    const [busy, setBusy] = useState("")
    const [prov, setProv] = useState(() => (PROVIDERS[ls.get("mg-ai-provider")] ? ls.get("mg-ai-provider") : "anthropic"))
    const [aiKey, setAiKey] = useState(() => ls.get("mg-ai-key-" + prov))
    const [keep, setKeep] = useState(() => !!ls.get("mg-ai-key-" + prov))
    const [model, setModel] = useState(() => ls.get("mg-ai-model-" + prov))
    const [check, setCheck] = useState(() => ls.get("mg-ai-check") !== "off")
    const [sets, setSets] = useState(() => !ls.get("mg-ai-key-" + prov))
    const [link, setLink] = useState("")
    const [linkMsg, setLinkMsg] = useState("")
    const stage = useRef<HTMLSpanElement>(null)
    const logEnd = useRef<HTMLDivElement>(null)
    const canComponent = useIsAllowedTo("addComponentInstance", "createCodeFile")
    const canSVG = useIsAllowedTo("addSVG")

    useEffect(() => { logEnd.current?.scrollIntoView({ block: "nearest" }) }, [log])
    // the current icon, registered under its own name so the preview and the inserted component draw it
    const preview = cur ? (MG.register([cur.ic] as never), MG.svg(cur.ic.n, { style: look.style === "solid" ? "solid" : "outline", size: 64, stroke: look.weight })) : ""
    const play = () => { if (stage.current && cur) MG.attach(stage.current, cur.ic.n).play() }
    useEffect(play, [preview]) // eslint-disable-line react-hooks/exhaustive-deps

    const pickProv = (p: string) => { setProv(p); ls.set("mg-ai-provider", p); setAiKey(ls.get("mg-ai-key-" + p)); setKeep(!!ls.get("mg-ai-key-" + p)); setModel(ls.get("mg-ai-model-" + p)) }
    const typeKey = (v: string) => { setAiKey(v); if (keep) ls.set("mg-ai-key-" + prov, v.trim()) }
    const say = (l: Line) => setLog((x) => [...x, l].slice(-30))
    const adopt = (next: Cur, note: string, tag: string, text: string) => {
        setSteps((s) => [...s, cur].slice(-20))
        setCur(next)
        say({ who: "ai", text: note || "Done.", tag })
        setTalk((t) => [...t, { me: text, ai: note + (tag ? " [" + tag + "]" : "") }].slice(-12))
    }
    const applyReply = (res: Reply, text: string) => {
        const did: string[] = []
        let shapes = cur ? cur.shapes : null, ic = cur ? cur.ic : null
        if (res.draw) {
            shapes = res.draw
            ic = iconFrom(res.draw, res.details, res.A, res.sound, slug(res.name) || (cur ? cur.ic.n : "my-icon"))
            did.push("drew " + res.draw.length + " shape" + (res.draw.length === 1 ? "" : "s"))
        } else if (ic && res.A.length) ic = { ...ic, A: res.A, ...(res.sound ? { s: res.sound } : {}) }
        if (res.A.length) { const n = new Set(res.A.flatMap((a) => a.l.split(" "))).size; did.push("motion for " + n + " part" + (n === 1 ? "" : "s")) }
        if (res.sound && did.length) did.push('sound "' + res.sound + '"')
        if (!ic || !did.length) return say({ who: "ai", text: res.note || "I could not change anything for that. Try describing it differently." })
        // a new name each time the drawing changes, so an earlier insert on the canvas keeps its own drawing
        adopt({ ic: { ...ic, n: slug(String(ic.n).replace(/-\d+$/, "")) + "-" + Math.floor(Math.random() * 9000 + 1000) }, shapes }, res.note, did.join(" · "), text)
    }

    const send = async (three: boolean) => {
        const text = ask.trim()
        if (busy) return
        if (!text) return say({ who: "err", text: "Describe the icon first, for example “a bell that rings”." })
        if (!aiKey.trim()) { setSets(true); return say({ who: "err", text: "Paste your " + PROVIDERS[prov].label + " API key under AI settings first." }) }
        say({ who: "me", text, tag: three ? "3 versions" : "" }); setAsk(""); setBusy(three ? "Drawing 3 versions…" : "Thinking…")
        const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 150000)
        const call = (brief: Brief) => askModel(prov, aiKey.trim(), model.trim(), brief, ((u: RequestInfo, o?: RequestInit) => fetch(u, { ...o, signal: stop.signal })) as typeof fetch)
        const parts = cur ? (cur.ic.L as { i: string; k: string; p: { d: string }[] }[]).map((l) => { const d = l.p.map((q) => q.d).join(" "); return { id: l.i, kind: l.k === "i" ? "inner detail" : "line shape", box: boxOfPath(d), d } }) : []
        const boxes: Record<string, number[]> = {}; parts.forEach((p) => { boxes[p.id] = p.box })
        const motion = cur && Array.isArray(cur.ic.A) && cur.ic.A.length ? (cur.ic.A as Motion[]) : null
        const state = { parts, motion, drawing: cur ? cur.shapes : null, name: cur ? String(cur.ic.n).replace(/-\d+$/, "") : "" }
        // an answer that cannot be read is asked for once more before the person sees an error
        const once = async (hint: string): Promise<Reply> => {
            const go = async () => cleanReply(await call(chatBrief(state, talk, text + (hint ? "\n" + hint + " Return a drawing." : ""), DRAW_SOUNDS)), { boxes, sounds: DRAW_SOUNDS })
            try { return await go() } catch (e) { if (e && (e as { unread?: boolean }).unread) return go(); throw e }
        }
        // a fresh drawing is tidied by code, then shown to the model once as a picture to fix what code cannot see
        const refine = async (res: Reply): Promise<Reply> => {
            if (!res.draw) return res
            const p1 = polish(res.draw), first = { ...res, draw: p1.shapes, A: movePivots(res.A, p1.move) }
            if (!check) return first
            setBusy("Checking the drawing…")
            try {
                const img = await picture(first.draw)
                if (!img) return first
                const brief = reviewBrief(first, text, p1.issues, DRAW_SOUNDS); brief.image = img
                const b2: Record<string, number[]> = {}; first.draw.forEach((x, i) => { b2["p" + i] = boxOfPath(shapeD(x)) })
                const two = cleanReply(await call(brief), { boxes: b2, sounds: DRAW_SOUNDS })
                if (two.ok || (!two.draw && !two.A.length)) return first
                if (!two.draw) return { ...first, A: two.A.length ? two.A : first.A }
                const p2 = polish(two.draw)
                return { ...first, draw: p2.shapes, details: two.details, A: movePivots(two.A, p2.move), sound: two.sound || first.sound }
            } catch { return first } // the second look is a bonus: if it fails, the first drawing is still used
        }
        try {
            if (three) {
                const all = await Promise.allSettled(VERSIONS.map((v) => once(v)))
                const ok = all.filter((x): x is PromiseFulfilledResult<Reply> => x.status === "fulfilled" && !!x.value.draw).map((x) => { const p = polish(x.value.draw!); return { ...x.value, draw: p.shapes, A: movePivots(x.value.A, p.move) } })
                if (!ok.length) { const bad = all.find((x): x is PromiseRejectedResult => x.status === "rejected"); throw bad ? bad.reason : new Error("None of the versions came back as a drawing. Try again, or describe it differently.") }
                say({ who: "ai", text: "Here are " + ok.length + " versions. Pick one; you can switch later.", picks: ok })
                setTalk((t) => [...t, { me: text, ai: "Offered " + ok.length + " versions to pick from." }].slice(-12))
            } else applyReply(await refine(await once("")), text)
        } catch (e) {
            const err = e as Error
            const m = err && err.name === "AbortError" ? "The provider took more than two and a half minutes to answer, so the request was stopped. Try again." : err && err.message && !/Failed to fetch|NetworkError|Load failed/i.test(err.message) ? err.message : "The provider could not be reached. Check your connection and try again."
            say({ who: "err", text: m }); if (/key/i.test(m)) setSets(true); setAsk(text)
        } finally { clearTimeout(timer); setBusy("") }
    }

    const openLink = async () => {
        const m = link.trim().match(/#i=([A-Za-z0-9._-]+)/) || link.trim().match(/^(1\.[A-Za-z0-9_-]+)$/)
        if (!m) return setLinkMsg("Paste a share link from the icon maker (it has #i= in it).")
        try {
            const ic = await readShare(m[1])
            setSteps((s) => [...s, cur].slice(-20))
            setCur({ ic: { ...ic, n: slug(ic.n) + "-" + Math.floor(Math.random() * 9000 + 1000) } as IconData, shapes: null })
            setLink(""); setLinkMsg("")
            say({ who: "note", text: "Opened “" + title(ic.n) + "” from the icon maker. Insert it, or ask the AI to change its motion." })
        } catch (e) { setLinkMsg((e as Error).message) }
    }
    const insert = async (kind: "animated" | "svg") => {
        if (!cur || busy) return
        setBusy(kind === "svg" ? "Adding…" : "Adding…")
        try { await place(cur.ic, title(String(cur.ic.n).replace(/-\d+$/, "")), look, kind); framer.notify(title(String(cur.ic.n).replace(/-\d+$/, "")) + " added.", { variant: "success" }) }
        catch (e) { framer.notify(e instanceof Error ? e.message : "The icon could not be added.", { variant: "error" }) }
        finally { setBusy("") }
    }
    const undo = () => { const was = steps[steps.length - 1]; setSteps((s) => s.slice(0, -1)); setCur(was || null); say({ who: "note", text: "Undone." }) }
    const fresh = () => { setCur(null); setSteps([]); setLog([]); setTalk([]) }

    return (
        <div className="create">
            <div className="chat">
                {!log.length && !cur && (
                    <div className="tips">
                        <p>Describe an icon. The AI draws it in the Magic Glyphs style and animates it; then keep chatting to change it.</p>
                        {TIPS.map((t) => <button key={t} className="tip" onClick={() => setAsk(t)}>{t}</button>)}
                    </div>
                )}
                {log.map((l, i) => (
                    <div key={i} className={"msg " + l.who}>
                        <p>{l.text}</p>
                        {l.tag && <small>{l.tag}</small>}
                        {l.picks && (
                            <div className="picks" role="group" aria-label="Versions">
                                {l.picks.map((r, k) => <button key={k} aria-label={"Use version " + (k + 1)} onClick={() => applyReply(r, "version " + (k + 1))} dangerouslySetInnerHTML={{ __html: thumb(r.draw!) }} />)}
                            </div>
                        )}
                    </div>
                ))}
                {busy && <div className="msg ai wait"><p>{busy}</p></div>}
                <div ref={logEnd} />
            </div>

            {cur && (
                <div className="made">
                    <span className="stage" ref={stage} style={{ color: look.color }} onMouseEnter={play} onClick={play} dangerouslySetInnerHTML={{ __html: preview }} />
                    <div className="meta">
                        <strong>{title(String(cur.ic.n).replace(/-\d+$/, ""))}</strong>
                        <span>{(cur.ic.L as unknown[]).length} parts · hover to play</span>
                        <span className="acts">
                            <button className="link" disabled={!steps.length || !!busy} onClick={undo}>Undo</button>
                            <button className="link" disabled={!!busy} onClick={fresh}>New</button>
                        </span>
                    </div>
                </div>
            )}

            <form className="ask" onSubmit={(e) => { e.preventDefault(); send(false) }}>
                <textarea rows={2} placeholder={cur ? "Change it: “make the bell swing more”" : "Draw or animate…"} value={ask} onChange={(e) => setAsk(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(false) } }} aria-label="Message for the AI" />
                <div className="row">
                    <button type="submit" className="framer-button-primary" disabled={!!busy}>{cur ? "Send" : "Draw"}</button>
                    {!cur && <button type="button" disabled={!!busy} onClick={() => send(true)} title="Three drawings at once; pick the one you like">3 versions</button>}
                </div>
            </form>

            {cur && (
                <>
                    <div className="row">
                        <label className="field">Colour<input type="color" value={look.color} onChange={(e) => setLook({ ...look, color: e.target.value })} /></label>
                        <label className="field">Plays on
                            <select value={look.trigger} onChange={(e) => setLook({ ...look, trigger: e.target.value })}>
                                <option value="hover">Hover</option><option value="click">Click</option><option value="appear">Appear</option>
                                <option value="view">Scroll into view</option><option value="loop">Loop (autoplay)</option><option value="none">Never (still)</option>
                            </select>
                        </label>
                    </div>
                    <label className="field check"><input type="checkbox" checked={look.sound} onChange={(e) => setLook({ ...look, sound: e.target.checked })} />Play the icon's sound too</label>
                    <button className="framer-button-primary" disabled={!canComponent || !!busy} onClick={() => insert("animated")}>Insert animated icon</button>
                    <button disabled={!canSVG || !!busy} onClick={() => insert("svg")}>Insert as static SVG</button>
                </>
            )}

            <details className="sets" open={sets} onToggle={(e) => setSets((e.target as HTMLDetailsElement).open)}>
                <summary>AI settings{aiKey ? "" : " · add your key"}</summary>
                <label className="field">Provider
                    <select value={prov} onChange={(e) => pickProv(e.target.value)}>{Object.entries(PROVIDERS).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}</select>
                </label>
                <input type="password" autoComplete="off" placeholder={"Your API key (" + PROVIDERS[prov].hint + ")"} value={aiKey} onChange={(e) => typeKey(e.target.value)} aria-label="API key" />
                <input type="text" placeholder={"Model (" + PROVIDERS[prov].model + ")"} value={model} onChange={(e) => { setModel(e.target.value); ls.set("mg-ai-model-" + prov, e.target.value.trim()) }} aria-label="Model" />
                <label className="field check"><input type="checkbox" checked={keep} onChange={(e) => { setKeep(e.target.checked); ls.set("mg-ai-key-" + prov, e.target.checked ? aiKey.trim() : "") }} />Remember the key on this computer</label>
                <label className="field check"><input type="checkbox" checked={check} onChange={(e) => { setCheck(e.target.checked); ls.set("mg-ai-check", e.target.checked ? "" : "off") }} />Check each drawing (a second look, better icons)</label>
                <p>Your key goes from Framer straight to {PROVIDERS[prov].label.replace(/ \(.*/, "")}, never to Magic Glyphs. You pay the provider for what you use.</p>
            </details>

            <div className="from">
                <strong>From the icon maker</strong>
                <p>Draw an icon, trace an image or remix one on the web, then use “Copy share link” and paste it here.</p>
                <div className="row">
                    <input type="text" placeholder="magicglyphs.com/share/#i=…" value={link} onChange={(e) => { setLink(e.target.value); setLinkMsg("") }} onKeyDown={(e) => e.key === "Enter" && openLink()} aria-label="Share link" />
                    <button onClick={openLink} disabled={!link.trim()}>Open</button>
                </div>
                {linkMsg && <p className="bad">{linkMsg}</p>}
                <a className="ext" href={MAKER} target="_blank" rel="noreferrer">Open the icon maker ↗</a>
            </div>
        </div>
    )
}
