import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import path from "node:path"
export default defineConfig({
    root: path.resolve(__dirname, ".."),
    plugins: [react()],
    resolve: { alias: [{ find: /^@framer\/plugin$/, replacement: path.resolve(__dirname, "stub.ts") }] },
    server: { port: 5199 },
})
