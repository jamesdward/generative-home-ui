// Proves every cheatsheet pattern works before the model is taught it
// (experiment 007): renders each in the UI SDK sandbox, checks it loads with
// no errors, that keyboard interaction works (keyboard probe), and that its
// agent action succeeds. No model calls.
//   node evals/improvise/cheatsheet.check.mjs --url http://localhost:3000 [--runtime react]
import puppeteer from "puppeteer-core"
import { patterns as uiSdkPatterns } from "../../src/improvise/cheatsheet-patterns.mjs"
import { patterns as reactPatterns } from "../../src/improvise/cheatsheet-react-patterns.mjs"
import { probeKeyboard } from "./keyboard.mjs"

const url = process.argv.includes("--url") ? process.argv[process.argv.indexOf("--url") + 1] : "http://localhost:3000"
const runtime = process.argv.includes("--runtime") ? process.argv[process.argv.indexOf("--runtime") + 1] : "ui-sdk"
const patterns = runtime === "react" ? reactPatterns : uiSdkPatterns
const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new" })
let failed = 0
for (const p of patterns) {
  const page = await browser.newPage()
  page.on("pageerror", (e) => console.log("  [pageerror]", e.message))
  await page.goto(`${url}/?theme=day&improviser=${runtime}`, { waitUntil: "networkidle0" })
  await new Promise((r) => setTimeout(r, 500))
  await page.evaluate(
    (p) =>
      window.runAppTool(
        "composeLayout",
        {
          title: "c",
          rationale: "c",
          template: "split",
          primary: [{ id: "c", module: "improvised", title: p.id, html: p.html, script: p.script }],
        },
        "agent",
      ),
    p,
  )
  const status = await page.evaluate(() => window.runAppTool("improvisedSnapshot", { panel: "c" }, "agent"))
  const kb = status.ready ? await probeKeyboard(page) : null
  const act = status.ready
    ? await page.evaluate((a) => window.runAppTool("improvisedAct", { panel: "c", steps: [a] }, "agent"), p.action)
    : null
  const ok =
    status.ready &&
    !status.errors.length &&
    kb &&
    kb.keysChangeContent &&
    kb.unreachable === 0 &&
    kb.arrowWorking === kb.composites &&
    act?.ok
  if (!ok) failed++
  console.log(
    ok ? "PASS" : "FAIL",
    p.id,
    JSON.stringify({ ready: status.ready, errors: status.errors, kb, act: act?.ok ?? act?.error }),
  )
  await page.close()
}
await browser.close()
process.exit(failed ? 1 : 0)
