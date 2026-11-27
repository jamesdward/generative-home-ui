// React + shadcn equivalents of cheatsheet-patterns.mjs (experiment 008), so
// both runtimes get the same help: the same four widgets, the same agent
// actions, and the same check (evals/improvise/cheatsheet.check.mjs --runtime react).
// Written by hand with the APG keyboard patterns, as a React developer would.

export const patterns = [
  {
    id: "sortable-list",
    when: "reorderable list (drag, or Space to pick up, arrows to move, Space to drop)",
    action: { ref: "Stories", action: "moveTo", args: ["Zog", 0] },
    script: `function App() {
  const [order, setOrder] = React.useState(["The Gruffalo", "Zog", "Stick Man"])
  const [focus, setFocus] = React.useState(0)
  const [grabbed, setGrabbed] = React.useState(null)
  const refs = React.useRef({})
  const byKeyboard = React.useRef(false)
  const move = (item, index) =>
    setOrder((o) => { const n = o.filter((x) => x !== item); n.splice(Math.max(0, Math.min(index, n.length)), 0, item); return n })
  useAgentActions("Stories", { moveTo: (item, index) => move(String(item), Number(index)) }, { order })
  // Keep focus on the focused item after it moves (only for keyboard use, so we never steal focus).
  React.useEffect(() => { if (byKeyboard.current) refs.current[order[focus]]?.focus() }, [focus, order])
  const onKeyDown = (e, i) => {
    byKeyboard.current = true
    const item = order[i]
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); setGrabbed((g) => (g === item ? null : item)); return }
    if (e.key === "Escape") { setGrabbed(null); return }
    const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0
    if (!d) return
    e.preventDefault()
    const j = Math.max(0, Math.min(order.length - 1, i + d))
    if (grabbed === item) move(item, j)
    setFocus(j)
  }
  return (
    <ul role="listbox" aria-label="Stories" className="flex flex-col gap-2">
      {order.map((item, i) => (
        <li key={item} ref={(el) => (refs.current[item] = el)} role="option" aria-selected={grabbed === item}
          tabIndex={i === focus ? 0 : -1} onFocus={() => setFocus(i)} onKeyDown={(e) => onKeyDown(e, i)}
          draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", item)}
          onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); move(e.dataTransfer.getData("text/plain"), i) }}
          className={cn("rounded-md border px-3 py-2", grabbed === item && "bg-muted ring-2 ring-ring")}>
          {item}
        </li>
      ))}
    </ul>
  )
}`,
    html: "",
  },
  {
    id: "grid",
    when: "grid you move around with arrow keys (planners, boards of cells)",
    action: { ref: "Planner", action: "toggle", args: ["1:1"] },
    script: `function App() {
  const LABELS = [["Mon lunch", "Mon dinner"], ["Tue lunch", "Tue dinner"]]
  const [pos, setPos] = React.useState([0, 0])
  const [marked, setMarked] = React.useState([])
  const refs = React.useRef({})
  const byKeyboard = React.useRef(false)
  const toggle = (id) => setMarked((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]))
  useAgentActions("Planner", { toggle: (id) => toggle(String(id)) }, { marked })
  React.useEffect(() => { if (byKeyboard.current) refs.current[pos.join(":")]?.focus() }, [pos])
  const onKeyDown = (e, r, c) => {
    byKeyboard.current = true
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(r + ":" + c); return }
    const m = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]
    if (!m) return
    e.preventDefault()
    setPos([Math.max(0, Math.min(LABELS.length - 1, r + m[0])), Math.max(0, Math.min(LABELS[0].length - 1, c + m[1]))])
  }
  return (
    <div role="grid" aria-label="Planner" className="grid gap-2">
      {LABELS.map((row, r) => (
        <div role="row" key={r} className="grid grid-cols-2 gap-2">
          {row.map((label, c) => {
            const id = r + ":" + c
            const on = marked.includes(id)
            return (
              <div role="gridcell" key={id} ref={(el) => (refs.current[id] = el)} aria-selected={on}
                tabIndex={pos[0] === r && pos[1] === c ? 0 : -1} onKeyDown={(e) => onKeyDown(e, r, c)}
                onClick={() => { setPos([r, c]); toggle(id) }}
                className={cn("rounded-md border p-3", on && "bg-primary text-primary-foreground")}>
                {label}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}`,
    html: "",
  },
  {
    id: "search-picker",
    when: "type-to-filter picker (combobox): arrows move the highlight, Enter chooses",
    action: { ref: "Recipe", action: "choose", args: ["Fish pie"] },
    script: `function App() {
  const OPTIONS = ["Fish pie", "Coconut dal", "Bean tacos"]
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(-1)
  const [value, setValue] = React.useState(null)
  const shown = OPTIONS.filter((o) => o.toLowerCase().includes(query.toLowerCase()))
  useAgentActions("Recipe", { choose: (o) => setValue(String(o)), setQuery: (q) => setQuery(String(q)) }, { value })
  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % shown.length) }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + shown.length) % shown.length) }
    else if (e.key === "Enter" && shown[active]) { e.preventDefault(); setValue(shown[active]) }
  }
  return (
    <div className="flex max-w-sm flex-col gap-2">
      <ui.Input role="combobox" aria-label="Recipe" aria-expanded="true" aria-controls="recipe-options"
        aria-activedescendant={shown[active] ? "recipe-" + OPTIONS.indexOf(shown[active]) : undefined}
        value={query} placeholder="Type to filter" onKeyDown={onKeyDown}
        onChange={(e) => { setQuery(e.target.value); setActive(0) }} />
      <ul id="recipe-options" role="listbox" aria-label="Recipes" className="flex flex-col">
        {shown.map((o, i) => (
          <li key={o} id={"recipe-" + OPTIONS.indexOf(o)} role="option" aria-selected={value === o}
            onMouseDown={(e) => e.preventDefault()} onClick={() => setValue(o)}
            className={cn("rounded-md px-3 py-2", i === active && "bg-muted")}>
            {o}
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="text-muted-foreground">{value ? "Chosen: " + value : ""}</p>
    </div>
  )
}`,
    html: "",
  },
  {
    id: "board",
    when: "board that moves items between lists/columns (drag, or Space to pick up, Left/Right to change column, Up/Down to place, Space to drop)",
    action: { ref: "Chores", action: "moveTo", args: ["Feed the cat", "theo"] },
    script: `function App() {
  const COLUMNS = { iris: "Iris", theo: "Theo", unassigned: "Unassigned" }
  const KEYS = Object.keys(COLUMNS)
  const [lists, setLists] = React.useState({ iris: [], theo: [], unassigned: ["Feed the cat", "Tidy toys"] })
  const [grabbed, setGrabbed] = React.useState(null)
  const [status, setStatus] = React.useState("")
  const refs = React.useRef({})
  const byKeyboard = React.useRef(false)
  const columnOf = (item) => KEYS.find((k) => lists[k].includes(item))
  const moveTo = (item, list, index = 0) =>
    setLists((ls) => {
      const next = Object.fromEntries(Object.entries(ls).map(([k, v]) => [k, v.filter((x) => x !== item)]))
      next[list].splice(Math.max(0, Math.min(index, next[list].length)), 0, item)
      return next
    })
  useAgentActions("Chores", { moveTo: (item, list) => moveTo(String(item), String(list)) }, { lists })
  // Keep focus on a card after it moves to another column.
  React.useEffect(() => { if (byKeyboard.current && grabbed) refs.current[grabbed]?.focus() }, [lists, grabbed])
  const onKeyDown = (e, item) => {
    byKeyboard.current = true
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault()
      setGrabbed((g) => (g === item ? null : item))
      setStatus(grabbed === item ? item + " dropped in " + COLUMNS[columnOf(item)] : item + " picked up")
      return
    }
    if (grabbed !== item) return
    const col = columnOf(item)
    const i = KEYS.indexOf(col)
    const pos = lists[col].indexOf(item)
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault()
      const to = KEYS[Math.max(0, Math.min(KEYS.length - 1, i + (e.key === "ArrowLeft" ? -1 : 1)))]
      if (to !== col) { moveTo(item, to); setStatus(item + " moved to " + COLUMNS[to]) }
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault()
      moveTo(item, col, pos + (e.key === "ArrowUp" ? -1 : 1))
    } else if (e.key === "Escape") setGrabbed(null)
  }
  return (
    <div className="grid grid-cols-3 gap-3">
      {KEYS.map((k) => (
        <section key={k} aria-label={COLUMNS[k]} className="flex min-h-24 flex-col gap-2 rounded-md bg-muted p-2"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); moveTo(e.dataTransfer.getData("text/plain"), k, lists[k].length) }}>
          <h3 className="font-medium">{COLUMNS[k]}</h3>
          {lists[k].map((item) => (
            <ui.Button key={item} ref={(el) => (refs.current[item] = el)} variant="outline" aria-pressed={grabbed === item}
              draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", item)} onKeyDown={(e) => onKeyDown(e, item)}>
              {item}
            </ui.Button>
          ))}
        </section>
      ))}
      <p aria-live="polite" className="sr-only">{status}</p>
    </div>
  )
}`,
    html: "",
  },
]
