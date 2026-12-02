// Stand-in for the Framer API so the panel can be checked in a plain browser.
document.documentElement.dataset.framerTheme = "light"
export const calls: unknown[] = ((window as any).__calls = [])
let file: any = null
export const framer = {
    showUI() {},
    notify(m: string, o: unknown) { calls.push(["notify", m, o]) },
    async getCodeFiles() { return file ? [file] : [] },
    async getCodeFile() { return file },
    async createCodeFile(name: string, content: string) {
        calls.push(["createCodeFile", name, content.length])
        file = { id: "1", name, path: "/" + name, content, exports: [{ type: "component", name: "default", insertURL: "https://framer.com/m/MagicGlyph-test.js" }], setFileContent: async (c: string) => ((file.content = c), file) }
        ;(window as any).__component = content
        return file
    },
    async addSVG(a: unknown) { calls.push(["addSVG", a]) },
    subscribeToSelection(f: (n: unknown[]) => void) { (window as any).__select = f; f([]); return () => undefined },
    async setAttributes(id: string, a: unknown) { calls.push(["setAttributes", id, a]) },
    async addComponentInstance(a: unknown) { calls.push(["addComponentInstance", a]) },
}
export function useIsAllowedTo() { return true }

export function isTextNode(n: any) { return !!n && n.kind === "text" }
export function isComponentInstanceNode(n: any) { return !!n && n.kind === "instance" }
