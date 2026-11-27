// UI SDK behaviour patterns for the improvise cheatsheet (experiment 007).
//
// One source for both the model's guide (cheatsheet.ts) and the check that
// proves each pattern works in the sandbox (evals/improvise/cheatsheet.check.mjs).
// Plain JS so the Node check script can import it directly.

export const patterns = [
  {
    id: "sortable-list",
    when: "reorderable list (drag, or Space to pick up, arrows to move, Space to drop)",
    action: { ref: "Stories", action: "moveTo", args: ["Zog", 0] },
    script: `const ITEMS = ["The Gruffalo", "Zog", "Stick Man"]
const sortable = core.definePrimitive({
  name: "story-list",
  state: () => ({ order: ITEMS.slice(), moving: null, focused: null }),
  api: (context) => {
    const change = core.createChange(context)
    const reorder = core.createReorder(context, {
      slot: "item", key: "order", draft: "moving",
      set: (value, details) => change("order", value, details),
    })
    const roving = core.createRovingFocus(context, { slot: "item", key: "focused", orientation: () => "vertical" })
    return { reorder, roving, moveTo: (item, index) => reorder.move(String(item), Number(index)) }
  },
  slots: (slot) => ({
    root: slot({}),
    item: slot({
      props: { value: "string" },
      attrs: (state, part) => ({
        role: "option",
        "aria-selected": String(state.moving?.key === part.key),
        tabindex: part.api.roving.tabIndex(state, part),
      }),
      on: {
        keydown: (event, { el, api, key }) => api.reorder.keydown(event, key) || api.roving.keydown(event, el),
        pointerdown: (event, { api, key }) => api.reorder.pointerdown(event, key),
      },
      bind: (el, part) => {
        // Show the order with CSS order, so elements never move in the DOM.
        const paint = () => (el.style.order = String(part.api.reorder.order(part.store.get()).indexOf(part.key)))
        paint()
        const cleanups = [part.api.roving.bind(el, part), part.api.reorder.bind(el, part), part.store.subscribe(paint)]
        return () => cleanups.forEach((c) => c())
      },
    }),
  }),
  agent: { actions: ["moveTo"] },
})
web.createParts(sortable, {
  root: "story-list",
  item: { tag: "story-list-item", target: web.wrappedButton, display: "contents" },
})`,
    html: `<style>.list { display: flex; flex-direction: column; gap: var(--space-2); }</style>
<story-list aria-label="Stories">
  <div class="list" role="listbox" aria-label="Stories">
    <story-list-item value="The Gruffalo"><button>The Gruffalo</button></story-list-item>
    <story-list-item value="Zog"><button>Zog</button></story-list-item>
    <story-list-item value="Stick Man"><button>Stick Man</button></story-list-item>
  </div>
</story-list>`,
  },
  {
    id: "grid",
    when: "grid you move around with arrow keys (planners, boards of cells)",
    action: { ref: "Planner", action: "toggle", args: ["1:1"] },
    script: `const ROWS = 2, COLS = 2
const planner = core.definePrimitive({
  name: "planner",
  state: () => ({ active: null, marked: [] }),
  api: (context) => {
    const toggle = (id) => {
      const marked = context.store.get().marked
      context.store.set({ marked: marked.includes(id) ? marked.filter((m) => m !== id) : [...marked, id] })
    }
    return { grid: core.createGridFocus(context, { key: "active", rows: () => ROWS, cols: () => COLS }), toggle }
  },
  slots: (slot) => ({
    root: slot({ role: "grid" }),
    row: slot({ role: "row" }),
    cell: slot({
      props: { id: "string", row: "number", col: "number" },
      attrs: (state, { props, api }) => ({
        role: "gridcell",
        tabindex: api.grid.tabIndex(state, props),
        "aria-selected": String(state.marked.includes(props.id)),
      }),
      on: {
        keydown: (event, { api, props }) => {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); api.toggle(props.id); return }
          api.grid.keydown(event)
        },
        pointerdown: (event, { api, props }) => api.grid.focus(props, { reason: "item-press", event }),
      },
      press: ({ api, props }) => api.toggle(props.id),
      bind: (el, part) => part.api.grid.bind(el, part.props),
    }),
  }),
  agent: { actions: ["toggle"] },
})
web.createParts(planner, { root: "my-planner", row: "my-planner-row", cell: "my-planner-cell" })`,
    html: `<my-planner aria-label="Planner">
  <my-planner-row><my-planner-cell id="0:0" row="0" col="0">Mon lunch</my-planner-cell><my-planner-cell id="0:1" row="0" col="1">Mon dinner</my-planner-cell></my-planner-row>
  <my-planner-row><my-planner-cell id="1:0" row="1" col="0">Tue lunch</my-planner-cell><my-planner-cell id="1:1" row="1" col="1">Tue dinner</my-planner-cell></my-planner-row>
</my-planner>`,
  },
  {
    id: "search-picker",
    when: "type-to-filter picker (combobox): arrows move the highlight, Enter chooses",
    action: { ref: "Recipe", action: "choose", args: ["Fish pie"] },
    script: `const OPTIONS = ["Fish pie", "Coconut dal", "Bean tacos"]
const picker = core.definePrimitive({
  name: "recipe-picker",
  state: () => ({ query: "", highlighted: null, value: null }),
  api: (context) => {
    const change = core.createChange(context)
    const listbox = core.createListbox(context, { key: "highlighted", focus: "virtual", query: () => context.store.get().query })
    return {
      listbox,
      choose: (option, event) => change("value", String(option), { reason: "item-press", event }),
      setQuery: (query) => { context.store.set({ query: String(query) }); listbox.move("first") },
    }
  },
  slots: (slot) => ({
    root: slot({}),
    input: slot({
      attrs: (state, { api }) => ({
        role: "combobox", "aria-expanded": "true", "aria-controls": "recipe-options",
        "aria-activedescendant": api.listbox.activeId(state) ?? undefined,
      }),
      on: {
        input: (event, { api }) => api.setQuery(event.target.value),
        keydown: (event, { api, store }) => {
          const highlighted = store.get().highlighted
          if (event.key === "Enter" && highlighted) { event.preventDefault(); api.choose(highlighted, event); return }
          api.listbox.keydown(event)
        },
      },
    }),
    option: slot({
      role: "option",
      focus: "active-descendant",
      props: { value: "string" },
      present: (_state, part) => part.api.listbox.shows(part),
      attrs: (state, part) => ({ ...part.api.listbox.attrs(state, part), "aria-selected": String(state.value === part.key) }),
      press: ({ key, api }, event) => api.choose(key, event),
      on: { pointerdown: (event) => event.preventDefault() },
      bind: (el, part) => part.api.listbox.bind(el, part),
    }),
    chosen: slot({
      bind: (el, part) => {
        const show = () => (el.textContent = part.store.get().value ? "Chosen: " + part.store.get().value : "")
        show()
        return part.store.subscribe(show)
      },
    }),
  }),
  agent: { actions: ["choose", "setQuery"] },
})
web.createParts(picker, {
  root: "recipe-picker",
  input: { tag: "recipe-picker-input", target: web.wrappedChild("input"), display: "contents" },
  option: "recipe-picker-option",
  chosen: "recipe-picker-chosen",
})`,
    html: `<recipe-picker aria-label="Recipe">
  <recipe-picker-input><input aria-label="Recipe" placeholder="Type to filter"></recipe-picker-input>
  <div id="recipe-options" role="listbox" aria-label="Recipes">
    <recipe-picker-option value="Fish pie">Fish pie</recipe-picker-option>
    <recipe-picker-option value="Coconut dal">Coconut dal</recipe-picker-option>
    <recipe-picker-option value="Bean tacos">Bean tacos</recipe-picker-option>
  </div>
  <recipe-picker-chosen aria-live="polite"></recipe-picker-chosen>
</recipe-picker>`,
  },
  {
    id: "board",
    when: "board that moves items between lists/columns (drag, or Space to pick up, Left/Right to change column, Up/Down to place, Space to drop)",
    action: { ref: "Chores", action: "moveTo", args: ["Feed the cat", "theo"] },
    script: `const COLUMNS = { iris: "Iris", theo: "Theo", unassigned: "Unassigned" }
const board = core.definePrimitive({
  name: "chore-board",
  state: () => ({ lists: { iris: [], theo: [], unassigned: ["Feed the cat", "Tidy toys"] }, moving: null }),
  api: (context) => {
    const change = core.createChange(context)
    const transfer = core.createTransfer(context, {
      key: "lists", draft: "moving",
      order: () => Object.keys(COLUMNS),
      listLabel: (list) => COLUMNS[list],
      set: (value, details) => change("lists", value, details),
    })
    return { transfer, moveTo: (item, list) => transfer.move(String(item), String(list), 0) }
  },
  slots: (slot) => ({
    root: slot({
      // Render from state: put each card element in its column, in order (the draft while moving).
      bind: (el, part) => {
        const place = () => {
          const lists = part.api.transfer.lists(part.store.get())
          const focused = document.activeElement
          for (const [list, keys] of Object.entries(lists)) {
            const column = el.querySelector('[data-cards="' + list + '"]')
            for (const key of keys) {
              const card = el.querySelector('chore-board-item[value="' + CSS.escape(key) + '"]')
              if (card) column.appendChild(card) // moves it, and keeps the order
            }
          }
          if (focused && focused !== document.activeElement) focused.focus()
        }
        place()
        return part.store.subscribe(place)
      },
    }),
    list: slot({
      props: { value: "string" },
      bind: (el, part) => part.api.transfer.bindList(el, part.key),
    }),
    item: slot({
      props: { value: "string" },
      attrs: (state, part) => ({ "aria-pressed": String(part.api.transfer.moving(state, part.key)) }),
      on: {
        keydown: (event, { api, key }) => api.transfer.keydown(event, key),
        pointerdown: (event, { api, key }) => api.transfer.pointerdown(event, key),
      },
      bind: (el, part) => part.api.transfer.bindItem(el, part.key),
    }),
  }),
  agent: { actions: ["moveTo"] },
})
web.createParts(board, {
  root: "chore-board",
  list: "chore-board-list",
  item: { tag: "chore-board-item", target: web.wrappedButton, display: "contents" },
})`,
    html: `<style>.cols { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-3); } [data-cards] { display: flex; flex-direction: column; gap: var(--space-2); min-height: 4rem; }</style>
<chore-board aria-label="Chores">
  <div class="cols">
    <chore-board-list value="iris"><h3>Iris</h3><div data-cards="iris"></div></chore-board-list>
    <chore-board-list value="theo"><h3>Theo</h3><div data-cards="theo"></div></chore-board-list>
    <chore-board-list value="unassigned"><h3>Unassigned</h3><div data-cards="unassigned">
      <chore-board-item value="Feed the cat"><button>Feed the cat</button></chore-board-item>
      <chore-board-item value="Tidy toys"><button>Tidy toys</button></chore-board-item>
    </div></chore-board-list>
  </div>
</chore-board>`,
  },
]
