// Types for the icon maker's AI chat (ai-motion.js, copied from the website by scripts/gen-component.mjs).
export type Shape = Record<string, unknown> & { t: string }
export type Motion = { l: string; p: string; k: number[][]; st: number; d: number; o?: number[]; from?: number }
export type Brief = { system: string; user: string; image?: string }
export type Reply = { ok?: boolean; draw: Shape[] | null; details: boolean[] | null; A: Motion[]; sound: string; note: string; name: string }
export const PROVIDERS: Record<string, { label: string; model: string; hint: string }>
export const DRAW_SOUNDS: string[]
export function askModel(provider: string, key: string, model: string, brief: Brief, fetchFn?: typeof fetch): Promise<string>
export function chatBrief(state: { parts: { id: string; kind: string; box: number[]; d: string }[]; motion: Motion[] | null; drawing: Shape[] | null; name: string }, history: { me: string; ai: string }[], ask: string, sounds: string[]): Brief
export function cleanReply(text: string, ctx: { boxes: Record<string, number[]>; sounds: string[] }): Reply
export function polish(list: Shape[]): { shapes: Shape[]; move: { k: number; cx: number; cy: number; dx: number; dy: number }; issues: string[] }
export function movePivots(A: Motion[], m: { k: number; cx: number; cy: number; dx: number; dy: number }): Motion[]
export function reviewBrief(first: Reply, ask: string, issues: string[], sounds: string[]): Brief
