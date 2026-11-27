// Re-runs the keyboard probe on components saved by run.mjs, with no model
// calls: each saved source is re-rendered in its sandbox. Use this when the
// probe improves, so earlier runs can be measured the same way.
//
//   node evals/improvise/reprobe.mjs results/<stamp>.json --url http://localhost:3000
import fs from "node:fs"
import path from "node:path"
import puppeteer from "puppeteer-core"
import { probeKeyboard } from "./keyboard.mjs"

const [file] = process.argv.slice(2).filter((a) => a.endsWith(".json"))
const url = process.argv.includes("--url") ? process.argv[process.argv.indexOf("--url") + 1] : "http://localhost:3000"
const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const here = path.dirname(new URL(import.meta.url).pathname)
const results = JSON.parse(fs.readFileSync(path.resolve(here, file), "utf8"))

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  defaultViewport: { width: 1920, height: 1080 },
})
for (const r of results) {
  if (!r.source) continue
  const page = await browser.newPage()
  await page.goto(`${url}/?theme=day&improviser=${r.runtime.split("+")[0]}`, { waitUntil: "networkidle0" })
  await new Promise((res) => setTimeout(res, 500))
  await page.evaluate(
    (src) =>
      window.runAppTool(
        "composeLayout",
        {
          title: "Reprobe",
          rationale: "Reprobe",
          template: "split",
          primary: [{ id: "reprobe", module: "improvised", title: "Reprobe", html: src.html, script: src.script }],
        },
        "agent",
      ),
    r.source,
  )
  await page.evaluate(() => window.runAppTool("improvisedSnapshot", { panel: "reprobe" }, "agent"))
  r.keyboard = await probeKeyboard(page)
  console.log(r.prompt.padEnd(8), r.runtime.padEnd(12), r.run, JSON.stringify(r.keyboard))
  await page.close()
}
await browser.close()

const out = path.resolve(here, file.replace(/\.json$/, ".reprobed.json"))
fs.writeFileSync(out, JSON.stringify(results, null, 2))

const arms = [...new Set(results.map((r) => r.runtime))]
const prompts = [...new Set(results.map((r) => r.prompt))]
const cell = (xs) => {
  const comp = xs.reduce((a, r) => a + (r.keyboard?.composites ?? 0), 0)
  const ok = xs.reduce((a, r) => a + (r.keyboard?.arrowWorking ?? 0), 0)
  const keys = xs.filter((r) => r.keyboard?.keysChangeContent).length
  const unreachable = xs.reduce((a, r) => a + (r.keyboard?.unreachable ?? 0), 0)
  return `${keys}/${xs.length} keys act · arrows ${ok}/${comp} · ${unreachable} unreachable`
}
const md = `# Keyboard re-probe (${path.basename(file)})

"keys act": some key on a focusable item changed what's on screen (moved, reordered, marked).
"arrows": composite widgets (lists, grids, pickers…) that respond to arrow keys, by focus or aria-activedescendant.

| Prompt | ${arms.join(" | ")} |
| --- | ${arms.map(() => "---").join(" | ")} |
${prompts.map((p) => `| ${p} | ${arms.map((a) => cell(results.filter((r) => r.prompt === p && r.runtime === a))).join(" | ")} |`).join("\n")}
| **All** | ${arms.map((a) => cell(results.filter((r) => r.runtime === a))).join(" | ")} |
`
fs.writeFileSync(out.replace(/\.json$/, ".md"), md)
console.log("\n" + md)
