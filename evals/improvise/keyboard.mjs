// Keyboard probe for improvised components (experiment 006).
//
// Real key presses inside the sandbox (puppeteer can drive cross-origin
// frames). Measures what axe can't: whether interaction works by keyboard.
// Validated against known-good and known-bad widgets in keyboard.check.mjs.
//
// - tabStops: distinct elements reached by Tab
// - unreachable: interactive elements that can't get focus and aren't part
//   of a composite widget with a focusable member (roving tabindex)
// - composites / arrowWorking: list, grid, radio group, tab list, toolbar,
//   menu, tree or combobox widgets, and how many respond to arrow keys,
//   either by moving focus or by moving aria-activedescendant
// - keysChangeContent: whether some key on a focusable item changes what's
//   on screen (moves a chore, reorders a story, marks a cell). Tries arrows,
//   modified arrows, Enter, and the Space, arrow, Space pick-up pattern.

const COMPOSITE =
  "[role=listbox],[role=grid],[role=treegrid],[role=radiogroup],[role=tablist],[role=toolbar],[role=menu],[role=menubar],[role=tree],[role=combobox],[role=list][aria-orientation],[role=group][aria-orientation],input[aria-activedescendant],input[aria-controls]"
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export async function probeKeyboard(page) {
  const frame = page.frames().find((f) => f.url() === "about:srcdoc")
  if (!frame) return null
  // Key presses go to the focused frame: move the browser's focus into the sandbox first.
  const focusFrame = () => page.$eval("iframe.improvised__frame", (el) => el.focus())
  await focusFrame()

  const info = await frame.evaluate((composite) => {
    const root = document.getElementById("root")
    const interactiveSel =
      "button,a[href],input,select,textarea,[role=button],[role=checkbox],[role=radio],[role=switch],[role=slider],[role=tab],[role=option],[role=gridcell],[role=menuitem],[role=treeitem],[draggable=true]"
    const visible = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length)
    const items = [...root.querySelectorAll(interactiveSel)].filter(visible)
    // Outermost composites only (a combobox input inside a listbox wrapper counts once).
    // A list owned by an input (aria-controls) is part of that input's widget.
    const ownedBy = (c) => c.id && document.querySelector(`[aria-controls~="${c.id}"]`)
    const composites = [...root.querySelectorAll(composite)]
      .filter(visible)
      .filter((c, _, all) => !all.some((o) => o !== c && o.contains(c)))
      .filter((c) => !ownedBy(c))
    const inFocusableComposite = (el) => {
      const c = el.closest(composite)
      if (!c) return false
      // The container itself may hold the tab stop and hand focus to an item (Radix does this),
      // or an input may own the list (aria-controls + aria-activedescendant).
      return c.tabIndex >= 0 || [...c.querySelectorAll("*")].some((x) => x.tabIndex >= 0) || !!ownedBy(c)
    }
    const unreachable = items.filter((el) => el.tabIndex < 0 && !el.disabled && !inFocusableComposite(el)).length
    composites.forEach((c, i) => c.setAttribute("data-kb-probe", String(i)))
    return { interactive: items.length, unreachable, composites: composites.length }
  }, COMPOSITE)

  // Tab walk
  const seen = []
  await frame.evaluate(() => {
    const first = [...document.querySelectorAll("#root *")].find((el) => el.tabIndex >= 0 && !el.disabled)
    first?.focus()
  })
  for (let i = 0; i < 40; i++) {
    const id = await frame.evaluate(() => {
      const a = document.activeElement
      if (!a || a === document.body) return null
      a.dataset.kbSeen ??= String(Math.random())
      return a.dataset.kbSeen
    })
    if (!id || seen.includes(id)) break
    seen.push(id)
    await page.keyboard.press("Tab")
    await sleep(60)
  }

  // Arrow keys inside each composite: focus moves, or aria-activedescendant moves.
  let arrowWorking = 0
  for (let i = 0; i < info.composites; i++) {
    await focusFrame()
    const before = await frame.evaluate((i) => {
      const c = document.querySelector(`[data-kb-probe="${i}"]`)
      const all = [c, ...c.querySelectorAll("*")]
      const target =
        all.find((el) => el.matches("input")) ??
        all.find((el) => el.tabIndex === 0) ??
        all.find((el) => el.tabIndex >= 0)
      target?.focus()
      const a = document.activeElement
      if (!a || !(c === a || c.contains(a))) return null
      a.dataset.kbId ??= String(Math.random())
      return {
        id: a.dataset.kbId,
        ad: a.getAttribute("aria-activedescendant") ?? c.getAttribute("aria-activedescendant"),
      }
    }, i)
    if (!before) continue
    let moved = false
    for (const key of ["ArrowDown", "ArrowRight", "ArrowDown"]) {
      await page.keyboard.press(key)
      // Some libraries (Radix) move focus on the next tick.
      await sleep(120)
      moved = await frame.evaluate(
        (i, before) => {
          const c = document.querySelector(`[data-kb-probe="${i}"]`)
          const a = document.activeElement
          if (!c || !a) return false
          const ad = a.getAttribute("aria-activedescendant") ?? c.getAttribute("aria-activedescendant")
          const focusMoved = (c === a || c.contains(a)) && a.dataset.kbId !== before.id
          return focusMoved || (!!ad && ad !== before.ad)
        },
        i,
        before,
      )
      if (moved) break
    }
    if (moved) arrowWorking++
  }

  // Do keys change content? Try common patterns on the first few tab stops.
  // What's on screen: visible text plus state attributes (a cell marked "eating out" may only
  // change aria-selected/aria-pressed). Focus-tracking attributes are left out so moving
  // focus alone doesn't count.
  const text = () =>
    frame.evaluate(() => {
      const root = document.getElementById("root")
      // Includes aria-expanded (a tree branch opening) and aria-valuenow (a slider moving).
      const attrs = [
        "aria-checked",
        "aria-pressed",
        "aria-selected",
        "aria-expanded",
        "aria-valuenow",
        "aria-label",
        "value",
      ]
      const state = [...root.querySelectorAll(attrs.map((a) => `[${a}]`).join(","))]
        .map((el) => attrs.map((a) => el.getAttribute(a)).join("|"))
        .join(";")
      return root.innerText + "\n" + state
    })
  // Every direction: an item at the end of a list or the last column can only move back.
  const dirs = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"]
  const patterns = [
    ...dirs.map((d) => [d]),
    ...dirs.flatMap((d) => [[`Alt+${d}`], [`Control+${d}`], [`Shift+${d}`]]),
    ...dirs.map((d) => ["Space", d, "Space"]),
    ["Enter"],
  ]
  let keysChangeContent = null
  outer: for (const stop of seen.slice(0, 3)) {
    for (const pattern of patterns) {
      await focusFrame()
      const focused = await frame.evaluate((stop) => {
        const el = document.querySelector(`[data-kb-seen="${stop}"]`)
        el?.focus()
        return document.activeElement === el
      }, stop)
      if (!focused) continue
      const before = await text()
      for (const combo of pattern) {
        const keys = combo.split("+")
        for (const k of keys.slice(0, -1)) await page.keyboard.down(k)
        await page.keyboard.press(keys.at(-1) === "Space" ? " " : keys.at(-1))
        for (const k of keys.slice(0, -1).reverse()) await page.keyboard.up(k)
        await sleep(120)
      }
      if ((await text()) !== before) {
        keysChangeContent = pattern.join(" → ")
        break outer
      }
    }
  }

  return { ...info, tabStops: seen.length, arrowWorking, keysChangeContent }
}
