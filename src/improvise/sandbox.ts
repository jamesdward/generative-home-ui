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

export interface ImprovisedSource {
  html: string
  script: string
  theme: "day" | "evening"
}

export function sandboxDocument({ html, script, theme }: ImprovisedSource, origin: string): string {
  const base = `${origin}/improvise/`
  const csp = [
    "default-src 'none'",
    `script-src ${base} 'unsafe-inline'`,
    `style-src ${base} 'unsafe-inline'`,
    "img-src data:",
    "font-src data:",
  ].join("; ")

  // The agent's code runs as its own inline module (string evaluation stays
  // blocked by the CSP), wrapped in try/catch so errors are reported back.
  // A syntax error fails that module and surfaces through the error listener.
  const agentCode = script.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--")

  return `<!doctype html>
<html lang="en-GB" style="color-scheme: ${theme === "evening" ? "dark" : "light"}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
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
  const report = (type, detail) => parent.postMessage({ source: "home-improvise", type, detail }, "*")
  window.__report = report
  addEventListener("error", (e) => report("error", String(e.message || e.error)))
  addEventListener("unhandledrejection", (e) => report("error", String(e.reason)))

  window.__runtime = import(${JSON.stringify(`${base}runtime.js`)}).then((UI) => {
    const agent = UI.createAgent()
    addEventListener("message", async (event) => {
      if (event.source !== parent || event.data?.source !== "home-app") return
      const { id, method, input } = event.data
      let result
      try {
        result = method === "snapshot" ? agent.snapshot() : await agent[method](input)
      } catch (e) {
        result = { error: String(e?.message ?? e) }
      }
      report("result", { id, result })
    })
    return { core: UI.core, web: UI.web, root: document.getElementById("root") }
  })
</script>
<script type="module">
  const { core, web, root } = await window.__runtime
  try {
${agentCode}
    root.innerHTML = ${JSON.stringify(html).replace(/<\//g, "<\\/")}
    window.__report("ready")
  } catch (e) {
    window.__report("error", String(e?.stack ?? e))
  }
</script>
</body>
</html>`
}

// ── Parent side ──

type Method = "snapshot" | "act" | "query"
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
