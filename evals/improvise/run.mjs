// Experiment 005: improvise with UI SDK behaviours vs React + shadcn.
//
// Drives the real app in headless Chrome: for each prompt and runtime, types
// the request into the composer (forcing improvisation), waits for the agent's
// turn to finish, then measures the outcome. Needs `npm run dev` running and a
// model key. Costs real tokens.
//
//   CHROME_PATH=/path/to/chrome node evals/improvise/run.mjs [--runs 2] [--url http://localhost:3000]
import fs from "node:fs"
import path from "node:path"
import puppeteer from "puppeteer-core"
import { probeKeyboard } from "./keyboard.mjs"

const args = process.argv.slice(2)
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : fallback
}
const RUNS = Number(opt("runs", 1))
const URL_BASE = opt("url", "http://localhost:3000")
const ONLY = opt("only", null)
// An arm is a runtime, optionally with UI SDK's docs available to the model.
const RUNTIMES = opt("arms", opt("runtimes", "ui-sdk,react")).split(",")
const PROMPTS = opt("prompts", "prompts.json")
const CHROME =
  process.env.CHROME_PATH ??
  (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "google-chrome")
const TURN_TIMEOUT = 240_000

const here = path.dirname(new URL(import.meta.url).pathname)
const prompts = JSON.parse(fs.readFileSync(path.join(here, PROMPTS), "utf8")).filter((p) => !ONLY || p.id === ONLY)

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  defaultViewport: { width: 1920, height: 1080 },
})
const results = []

for (const p of prompts) {
  for (const runtime of RUNTIMES) {
    for (let run = 1; run <= RUNS; run++) {
      const r = await runOne(p, runtime, run)
      results.push(r)
      console.log(
        `${p.id.padEnd(10)} ${runtime.padEnd(12)} #${run}  built=${r.built} operated=${r.operated} a11y=${r.a11y.serious}/${r.a11y.total} kb=${r.keyboard ? `${r.keyboard.arrowWorking}/${r.keyboard.composites} arrows, ${r.keyboard.tabStops} tabs, ${r.keyboard.unreachable} unreachable` : "–"} docs=${r.docsReads.length} ${r.seconds}s ${r.tokens.total}tok`,
      )
    }
  }
}
await browser.close()

const stamp = new Date().toISOString().replace(/[:.]/g, "-")
fs.writeFileSync(path.join(here, "results", `${stamp}.json`), JSON.stringify(results, null, 2))
fs.writeFileSync(path.join(here, "results", `${stamp}.md`), summarise(results))
console.log("\n" + summarise(results))

async function runOne(p, runtime, run) {
  const page = await browser.newPage()
  let modelCalls = 0
  page.on("response", (res) => {
    if (res.url().includes("/api/compose")) modelCalls++
  })
  const [rt, extra] = runtime.split("+")
  const params = `theme=day&improviser=${rt}&improvise=force${extra === "docs" ? "&docs=1" : ""}${extra === "cheatsheet" ? "&cheatsheet=1" : ""}`
  await page.goto(`${URL_BASE}/?${params}`, { waitUntil: "networkidle0" })
  await page.evaluate(() => {
    for (const k of Object.keys(localStorage)) if (k !== "home.improviser") localStorage.removeItem(k)
  })
  await page.reload({ waitUntil: "networkidle0" })
  await new Promise((r) => setTimeout(r, 600))

  const t0 = Date.now()
  await page.type('input[aria-label="Ask Home"]', p.prompt)
  await page.keyboard.press("Enter")
  let idleSince = 0
  while (Date.now() - t0 < TURN_TIMEOUT) {
    await new Promise((r) => setTimeout(r, 1000))
    const busy = await page.$('button[aria-label="Stop"]')
    if (busy) idleSince = 0
    else if (!idleSince) idleSince = Date.now()
    else if (Date.now() - idleSince > 4000 && Date.now() - t0 > 6000) break
  }
  const seconds = Math.round((Date.now() - t0) / 1000)

  const data = await page.evaluate(async () => {
    const parts = (window.__homeMessages ?? []).flatMap((m) => (m.role === "assistant" ? m.parts : []))
    const tools = parts
      .filter((x) => x.type.startsWith("tool-"))
      .map((x) => ({ name: x.type.slice(5), input: x.input, output: x.output, state: x.state }))
    const c = window.composition.get().current
    const panel = [...c.primary, ...(c.secondary ?? [])].find((x) => x.module === "improvised")
    const status = panel ? window.improviseHub.status(panel.id) : null
    const audit = panel && status?.ready ? await window.improviseHub.call(panel.id, "audit") : null
    const snapshot = panel && status?.ready ? await window.improviseHub.call(panel.id, "snapshot") : null
    return {
      tools,
      panel: panel
        ? {
            id: panel.id,
            runtime: panel.runtime,
            scriptChars: panel.script.length,
            htmlChars: panel.html.length,
            script: panel.script,
            html: panel.html,
          }
        : null,
      status,
      audit,
      snapshot,
      usage: window.__homeUsage ?? [],
    }
  })

  const composes = data.tools.filter(
    (t) => t.name === "composeLayout" && JSON.stringify(t.input ?? {}).includes('"improvised"'),
  )
  const snapshots = data.tools.filter((t) => t.name === "improvisedSnapshot")
  // Operating counts either way: inside the improvised panel, or a regular
  // module the agent chose to use alongside it (e.g. a checklist via act).
  const acts = data.tools.filter((t) => t.name === "improvisedAct" || t.name === "act")
  const sawErrors = snapshots.some((t) => t.output?.errors?.length)
  const built = Boolean(data.status?.ready && !data.status.errors.length)
  const operated = acts.some((t) => t.output?.ok === true)
  const violations = Array.isArray(data.audit) ? data.audit : []
  const tokens = data.usage.reduce(
    (a, u) => ({ input: a.input + (u.inputTokens ?? 0), output: a.output + (u.outputTokens ?? 0) }),
    { input: 0, output: 0 },
  )

  const keyboard = data.status?.ready ? await probeKeyboard(page) : null

  const shotDir = path.join(here, "results", "screens")
  fs.mkdirSync(shotDir, { recursive: true })
  await page.screenshot({ path: path.join(shotDir, `${p.id}-${runtime}-${run}.png`) })
  await page.close()

  return {
    prompt: p.id,
    runtime,
    run,
    improvised: Boolean(data.panel),
    built,
    firstTry: built && composes.length <= 1 && !sawErrors,
    attempts: composes.length,
    selfCorrected: built && sawErrors,
    operated,
    a11y: {
      total: violations.length,
      serious: violations.filter((v) => v.impact === "serious" || v.impact === "critical").length,
      ids: violations.map((v) => v.id),
    },
    toolCalls: data.tools.map((t) => `${t.name}${t.output?.ok === false ? " (failed)" : ""}`),
    usedModulesToo: data.tools.some((t) => t.name === "act"),
    keyboard,
    docsReads: data.tools.filter((t) => t.name === "readUiSdkDocs").map((t) => t.input?.section),
    exposedActions: Array.isArray(data.snapshot) ? data.snapshot.flatMap((c) => c.actions ?? []) : [],
    seconds,
    modelCalls,
    tokens: { ...tokens, total: tokens.input + tokens.output },
    code: data.panel ? { scriptChars: data.panel.scriptChars, htmlChars: data.panel.htmlChars } : null,
    errors: data.status?.errors ?? [],
    source: data.panel ? { script: data.panel.script, html: data.panel.html } : null,
  }
}

function summarise(rs) {
  const by = (rt) => rs.filter((r) => r.runtime === rt)
  const pct = (xs, f) => (xs.length ? `${Math.round((xs.filter(f).length / xs.length) * 100)}%` : "–")
  const avg = (xs, f) => (xs.length ? Math.round(xs.reduce((a, r) => a + f(r), 0) / xs.length) : 0)
  const avg1 = (xs, f) => avg(xs, (r) => f(r) * 10) / 10
  const rows = RUNTIMES.map((rt) => {
    const xs = by(rt)
    const comp = xs.reduce((a, r) => a + (r.keyboard?.composites ?? 0), 0)
    const working = xs.reduce((a, r) => a + (r.keyboard?.arrowWorking ?? 0), 0)
    return `| ${rt} | ${xs.length} | ${pct(xs, (r) => r.built)} | ${pct(xs, (r) => r.firstTry)} | ${pct(xs, (r) => r.operated)} | ${avg1(xs, (r) => r.a11y.serious)} | ${working}/${comp} | ${avg1(xs, (r) => r.keyboard?.unreachable ?? 0)} | ${avg1(xs, (r) => r.docsReads?.length ?? 0)} | ${avg(xs, (r) => r.seconds)}s | ${avg(xs, (r) => r.modelCalls)} | ${avg(xs, (r) => r.tokens.total).toLocaleString()} | ${avg(xs, (r) => r.code?.scriptChars ?? 0).toLocaleString()} |`
  })
  const kb = (r) =>
    r.keyboard
      ? `${r.keyboard.arrowWorking}/${r.keyboard.composites} arrows · ${r.keyboard.tabStops} tabs · ${r.keyboard.unreachable} unreachable`
      : "–"
  const detail = rs.map(
    (r) =>
      `| ${r.prompt} | ${r.runtime} | ${r.run} | ${r.built ? "✅" : "❌"} | ${r.attempts} | ${r.operated ? "✅" : "❌"} | ${r.a11y.ids.join(", ") || "none"} | ${kb(r)} | ${r.docsReads?.join(", ") || "–"} | ${r.seconds}s | ${r.tokens.total.toLocaleString()} |`,
  )
  return `# Improvise eval (${PROMPTS})

${new Date().toISOString()} · ${RUNS} run(s) per prompt per arm

| Arm | Runs | Built | First try | Operated | Serious a11y issues (avg) | Arrow-key widgets working | Unreachable controls (avg) | Docs reads (avg) | Time (avg) | Model calls (avg) | Tokens (avg) | Script chars (avg) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
${rows.join("\n")}

| Prompt | Arm | Run | Built | Attempts | Operated | a11y violations | Keyboard | Docs read | Time | Tokens |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
${detail.join("\n")}
`
}
