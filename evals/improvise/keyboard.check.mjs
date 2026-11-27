// Sanity check for the keyboard probe: known-good and known-bad widgets in
// both runtimes. Needs `npm run dev`. No model calls.
//   node evals/improvise/keyboard.check.mjs --url http://localhost:3000
import puppeteer from "puppeteer-core"
import { probeKeyboard } from "./keyboard.mjs"

const url = process.argv.includes("--url") ? process.argv[process.argv.indexOf("--url") + 1] : "http://localhost:3000"
const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

const cases = [
  {
    name: "react: Radix radio group (good)",
    runtime: "react",
    html: "",
    script: `function App() { return <ui.RadioGroup defaultValue="a" aria-label="Pick"><ui.RadioGroupItem value="a" aria-label="A" /><ui.RadioGroupItem value="b" aria-label="B" /></ui.RadioGroup> }`,
    expect: { composites: 1, arrowWorking: 1, unreachable: 0 },
  },
  {
    name: "react: listbox with no keyboard (bad)",
    runtime: "react",
    html: "",
    script: `function App() { return <ul role="listbox" aria-label="Stories"><li role="option" tabIndex={-1}>Zog</li><li role="option" tabIndex={-1}>Tiddler</li></ul> }`,
    expect: { composites: 1, arrowWorking: 0, unreachable: 2 },
  },
  {
    name: "react: combobox with aria-activedescendant (good)",
    runtime: "react",
    html: "",
    script: `function App() {
      const items = ["Fish pie", "Dal", "Tacos"]
      const [active, setActive] = React.useState(-1)
      return (
        <div>
          <input role="combobox" aria-label="Recipe" aria-controls="list" aria-expanded="true"
            aria-activedescendant={active >= 0 ? "opt-" + active : undefined}
            onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)) } }} />
          <ul role="listbox" id="list">{items.map((t, i) => <li key={t} id={"opt-" + i} role="option" aria-selected={i === active}>{t}</li>)}</ul>
        </div>
      )
    }`,
    expect: { composites: 1, arrowWorking: 1, unreachable: 0 },
  },
  {
    name: "ui-sdk: built-in tabs (good)",
    runtime: "ui-sdk",
    script: "",
    html: '<ui-tabs default-value="a"><ui-tabs-list aria-label="Days"><ui-tabs-tab value="a"><button type="button">Mon</button></ui-tabs-tab><ui-tabs-tab value="b"><button type="button">Tue</button></ui-tabs-tab></ui-tabs-list><ui-tabs-panel value="a">One</ui-tabs-panel><ui-tabs-panel value="b">Two</ui-tabs-panel></ui-tabs>',
    expect: { composites: 1, arrowWorking: 1, unreachable: 0 },
  },
  {
    name: "ui-sdk: listbox with roving tabindex but no arrow handling (bad)",
    runtime: "ui-sdk",
    script: "",
    html: '<ul role="listbox" aria-label="Stories"><li role="option" tabindex="0">Zog</li><li role="option" tabindex="-1">Tiddler</li></ul>',
    expect: { composites: 1, arrowWorking: 0, unreachable: 0 },
  },
]

const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new" })
const page = await browser.newPage()
let failed = 0
for (const c of cases) {
  await page.goto(`${url}/?theme=day&improviser=${c.runtime}`, { waitUntil: "networkidle0" })
  await new Promise((r) => setTimeout(r, 500))
  await page.evaluate(
    (c) =>
      window.runAppTool(
        "composeLayout",
        {
          title: "k",
          rationale: "k",
          template: "split",
          primary: [{ id: "k", module: "improvised", title: "K", html: c.html, script: c.script }],
        },
        "agent",
      ),
    c,
  )
  await page.evaluate(() => window.runAppTool("improvisedSnapshot", { panel: "k" }, "agent"))
  const got = await probeKeyboard(page)
  const ok = Object.entries(c.expect).every(([k, v]) => got?.[k] === v)
  if (!ok) failed++
  console.log(ok ? "PASS" : "FAIL", c.name, JSON.stringify(got))
}
await browser.close()
process.exit(failed ? 1 : 0)
