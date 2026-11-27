/**
 * Builds the sandboxed document for an improvised component and relays
 * agent calls into it.
 *
 * Security model (see docs/experiments/004-improvise.md):
 * - iframe `sandbox="allow-scripts"` without allow-same-origin gives an opaque
 *   origin. The code can't read the app's storage, cookies or DOM.
 * - The CSP allows scripts and styles only from our /improvise/ files and
 *   inline, and nothing else: no fetch, no images from the web, no websockets.
 * - It talks to the app only through the postMessage protocol below, and the
 *   app only accepts messages from that iframe's window.
 */

import { transform } from "sucrase"

export type ImproviseRuntime = "ui-sdk" | "react"

export interface ImprovisedSource {
  html: string
  script: string
  theme: "day" | "evening"
  runtime?: ImproviseRuntime
}

export function sandboxDocument(source: ImprovisedSource, origin: string): string {
  return source.runtime === "react" ? reactDocument(source, origin) : uiSdkDocument(source, origin)
}

const cspFor = (base: string) =>
  [
    "default-src 'none'",
    `script-src ${base} 'unsafe-inline'`,
    `style-src ${base} 'unsafe-inline'`,
    "img-src data:",
    "font-src data:",
  ].join("; ")

/** Keeps the agent's text from closing our <script> tags. */
const escapeForScript = (code: string) => code.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--")
const jsString = (text: string) => JSON.stringify(text).replace(/<\//g, "<\\/")

/**
 * Error reporting and the relay to the agent bridge inside the sandbox. Every
 * runtime exposes the same methods: snapshot, act and query, plus audit
 * (axe-core, loaded on demand) for experiment 005.
 */
const relay = (base: string) => `
  const report = (type, detail) => parent.postMessage({ source: "home-improvise", type, detail }, "*")
  window.__report = report
  addEventListener("error", (e) => report("error", String(e.message || e.error)))
  addEventListener("unhandledrejection", (e) => report("error", String(e.reason)))
  window.__connect = (bridge) => addEventListener("message", async (event) => {
    if (event.source !== parent || event.data?.source !== "home-app") return
    const { id, method, input } = event.data
    let result
    try {
      if (method === "audit") {
        const { default: axe } = await import(${JSON.stringify(`${base}axe.js`)})
        const r = await axe.run(document.getElementById("root"), { resultTypes: ["violations"] })
        result = r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help }))
      } else {
        result = method === "snapshot" ? bridge.snapshot() : await bridge[method](input)
      }
    } catch (e) {
      result = { error: String(e?.message ?? e) }
    }
    report("result", { id, result })
  })`

function uiSdkDocument({ html, script, theme }: ImprovisedSource, origin: string): string {
  const base = `${origin}/improvise/`
  // The agent's code runs as its own inline module (string evaluation stays
  // blocked by the CSP), wrapped in try/catch so errors are reported back.
  // A syntax error fails that module and surfaces through the error listener.
  return `<!doctype html>
<html lang="en-GB" style="color-scheme: ${theme === "evening" ? "dark" : "light"}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${cspFor(base)}">
<link rel="stylesheet" href="${base}ui-sdk.css">
<style>
  /* UI SDK's base sets font-family: inherit on the scope root, so the font goes on html. */
  html { font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
  html, body { margin: 0; height: 100%; }
  body { background: var(--surface-1); color: var(--ink); font-size: var(--text-md); line-height: var(--leading); }
  #root { box-sizing: border-box; min-height: 100%; padding: var(--space-4); display: flex; flex-direction: column; align-items: stretch; gap: var(--space-3); }
  /* House style for elements the agent writes itself, matching UI SDK's look. */
  #root :where(button:not([data-slot^="ui-"])) {
    display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2);
    height: var(--size); padding-inline: 14px; border: 0; border-radius: var(--radius-control);
    background: var(--surface-1); box-shadow: inset 0 0 0 1px var(--ink), var(--shadow-drop);
    color: var(--ink); font: inherit; font-weight: 500; cursor: default;
  }
  #root :where(button:hover) { background: var(--tint); }
  #root :where(button:active) { scale: 0.97; }
  #root :where(button[data-variant="solid"], button[aria-pressed="true"]) { background: var(--ink); color: var(--paper); }
  #root :where(button:disabled, button[data-disabled]) { box-shadow: inset 0 0 0 1px var(--line-faint); color: var(--line-disabled); }
  #root :where(h1, h2, h3) { margin: 0; font-weight: 600; letter-spacing: -0.01em; }
  #root :where(p) { margin: 0; }
  #root :where(.muted) { color: var(--muted); }
</style>
</head>
<body data-example="">
<div id="root"></div>
<script type="module">
${relay(base)}
  window.__runtime = import(${JSON.stringify(`${base}runtime.js`)}).then((UI) => {
    window.__connect(UI.createAgent())
    return { core: UI.core, web: UI.web, root: document.getElementById("root") }
  })
</script>
<script type="module">
  const { core, web, root } = await window.__runtime
  try {
${escapeForScript(script)}
    root.innerHTML = ${jsString(html)}
    window.__report("ready")
  } catch (e) {
    window.__report("error", String(e?.stack ?? e))
  }
</script>
</body>
</html>`
}

/** Compiles the agent's JSX in the app, so the sandbox never evaluates strings. */
export function compileJsx(code: string): { code: string } | { error: string } {
  try {
    return {
      code: transform(code, { transforms: ["jsx", "typescript"], jsxRuntime: "classic", production: true }).code,
    }
  } catch (e) {
    return { error: `JSX didn't compile: ${e instanceof Error ? e.message : String(e)}` }
  }
}

// shadcn's default neutral theme, mapped for Tailwind v4.
const shadcnTheme = `
  @custom-variant dark (&:is(.dark *));
  :root {
    --radius: 0.625rem;
    --background: oklch(1 0 0); --foreground: oklch(0.145 0 0);
    --card: oklch(1 0 0); --card-foreground: oklch(0.145 0 0);
    --popover: oklch(1 0 0); --popover-foreground: oklch(0.145 0 0);
    --primary: oklch(0.205 0 0); --primary-foreground: oklch(0.985 0 0);
    --secondary: oklch(0.97 0 0); --secondary-foreground: oklch(0.205 0 0);
    --muted: oklch(0.97 0 0); --muted-foreground: oklch(0.556 0 0);
    --accent: oklch(0.97 0 0); --accent-foreground: oklch(0.205 0 0);
    --destructive: oklch(0.577 0.245 27.325);
    --border: oklch(0.922 0 0); --input: oklch(0.922 0 0); --ring: oklch(0.708 0 0);
  }
  .dark {
    --background: oklch(0.145 0 0); --foreground: oklch(0.985 0 0);
    --card: oklch(0.205 0 0); --card-foreground: oklch(0.985 0 0);
    --popover: oklch(0.205 0 0); --popover-foreground: oklch(0.985 0 0);
    --primary: oklch(0.922 0 0); --primary-foreground: oklch(0.205 0 0);
    --secondary: oklch(0.269 0 0); --secondary-foreground: oklch(0.985 0 0);
    --muted: oklch(0.269 0 0); --muted-foreground: oklch(0.708 0 0);
    --accent: oklch(0.269 0 0); --accent-foreground: oklch(0.985 0 0);
    --destructive: oklch(0.704 0.191 22.216);
    --border: oklch(1 0 0 / 10%); --input: oklch(1 0 0 / 15%); --ring: oklch(0.556 0 0);
  }
  @theme inline {
    --radius-sm: calc(var(--radius) - 4px); --radius-md: calc(var(--radius) - 2px);
    --radius-lg: var(--radius); --radius-xl: calc(var(--radius) + 4px);
    --color-background: var(--background); --color-foreground: var(--foreground);
    --color-card: var(--card); --color-card-foreground: var(--card-foreground);
    --color-popover: var(--popover); --color-popover-foreground: var(--popover-foreground);
    --color-primary: var(--primary); --color-primary-foreground: var(--primary-foreground);
    --color-secondary: var(--secondary); --color-secondary-foreground: var(--secondary-foreground);
    --color-muted: var(--muted); --color-muted-foreground: var(--muted-foreground);
    --color-accent: var(--accent); --color-accent-foreground: var(--accent-foreground);
    --color-destructive: var(--destructive);
    --color-border: var(--border); --color-input: var(--input); --color-ring: var(--ring);
  }
  @layer base {
    * { @apply border-border outline-ring/50; }
    body { @apply bg-background text-foreground; }
  }`

function reactDocument({ html, script, theme }: ImprovisedSource, origin: string): string {
  const base = `${origin}/improvise/`
  const compiled = compileJsx(script)
  const body =
    "error" in compiled
      ? `window.__report("error", ${jsString(compiled.error)})`
      : `const { React, ui, useAgentActions, cn, mount, root } = await window.__runtime
  try {
${escapeForScript(compiled.code)}
    if (typeof App !== "function") throw new Error("Define function App() — it's what gets rendered.")
    mount(App, root)
    setTimeout(() => window.__report("ready"), 150)
  } catch (e) {
    window.__report("error", String(e?.stack ?? e))
  }`
  return `<!doctype html>
<html lang="en-GB" class="${theme === "evening" ? "dark" : ""}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${cspFor(base)}">
<script src="${base}tailwind.js"></script>
<style type="text/tailwindcss">${shadcnTheme}</style>
<style>html, body { margin: 0; height: 100%; } body { font-family: ui-sans-serif, system-ui, sans-serif; } #root { min-height: 100%; padding: 16px; box-sizing: border-box; }</style>
</head>
<body>
${html.replace(/<\/?script/gi, "")}
<div id="root"></div>
<script type="module">
${relay(base)}
  window.__runtime = import(${JSON.stringify(`${base}runtime-react.js`)}).then((R) => {
    window.__connect(R.bridge)
    return { React: R.React, ui: R.ui, useAgentActions: R.useAgentActions, cn: R.cn, mount: R.mount, root: document.getElementById("root") }
  })
</script>
<script type="module">
  ${body}
</script>
</body>
</html>`
}

// ── Parent side ──

type Method = "snapshot" | "act" | "query" | "audit"
interface Frame {
  window: Window
  errors: string[]
  ready: boolean
}

const frames = new Map<string, Frame>()
const pending = new Map<string, (value: unknown) => void>()
let seq = 0

if (typeof window !== "undefined") {
  window.addEventListener("message", (event) => {
    const data = event.data
    if (data?.source !== "home-improvise") return
    const entry = [...frames.entries()].find(([, f]) => f.window === event.source)
    if (!entry) return
    const [, frame] = entry
    if (data.type === "error") frame.errors.push(String(data.detail).slice(0, 1000))
    if (data.type === "ready") frame.ready = true
    if (data.type === "result") {
      pending.get(data.detail.id)?.(data.detail.result)
      pending.delete(data.detail.id)
    }
  })
}

export const improviseHub = {
  register(panelId: string, win: Window) {
    frames.set(panelId, { window: win, errors: [], ready: false })
    return () => frames.delete(panelId)
  },
  status(panelId: string) {
    const f = frames.get(panelId)
    return f ? { ready: f.ready, errors: f.errors } : null
  },
  panels() {
    return [...frames.keys()]
  },
  call(panelId: string, method: Method, input?: unknown, timeoutMs = 15_000): Promise<unknown> {
    const frame = frames.get(panelId)
    if (!frame) {
      return Promise.resolve({
        error: `No improvised panel "${panelId}". On screen: ${improviseHub.panels().join(", ") || "none"}.`,
      })
    }
    const id = `m${++seq}`
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        pending.delete(id)
        resolve({ error: "The improvised panel didn't answer in time.", errors: frame.errors })
      }, timeoutMs)
      pending.set(id, (value) => {
        clearTimeout(timer)
        resolve(value)
      })
      frame.window.postMessage({ source: "home-app", id, method, input }, "*")
    })
  },
}
