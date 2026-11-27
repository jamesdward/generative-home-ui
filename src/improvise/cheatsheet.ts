import { patterns } from "./cheatsheet-patterns.mjs"

/**
 * UI SDK behaviours cheatsheet for improvising (experiment 007): the
 * patterns the model would otherwise have to learn from the docs, distilled
 * to tested, working examples. Every pattern is proven in the sandbox by
 * evals/improvise/cheatsheet.check.mjs before the model sees it.
 */
interface Pattern {
  id: string
  when: string
  script: string
  html: string
}

export const improviseCheatsheet = `## UI SDK behaviours cheatsheet
For behaviour-heavy components, start from the matching pattern below. Each one is tested in this sandbox: keyboard support, focus and agent actions all work. Adapt names, data and styling; keep the behaviour wiring.

Key facts:
- core.createRovingFocus(context, { slot, key, orientation }) gives a list one tab stop and arrow keys. Use tabIndex(state, part), keydown(event, el) and bind(el, part).
- core.createReorder(context, { slot, key, draft, set }) sorts a list: drag, or Space to pick up, arrows to move, Space to drop. Call reorder.keydown(event, key) before roving.keydown. reorder.move(key, index) moves from code.
- core.createGridFocus(context, { key, rows, cols }) handles arrow keys in a grid. Cells need row/col props. Use tabIndex(state, props), keydown(event), focus(props) and bind(el, props).
- core.createListbox(context, { key, focus: "virtual", query }) is a filterable picker: the input keeps focus and points aria-activedescendant at listbox.activeId(state). Options use role "option", focus "active-descendant" and present: listbox.shows(part).
- core.createTransfer(context, { key, draft, order, set }) moves items between lists: drag, or Space, then Left/Right/Up/Down, then Space. transfer.lists(state) is the current lists (the draft while moving); render from it. transfer.move(key, list, index) moves from code.
- Custom elements don't re-render: show state by updating elements in bind (textContent, CSS order, or moving elements between containers), and keep focus on the element that had it.

${(patterns as Pattern[]).map((p) => `### ${p.id}: ${p.when}\nscript:\n${p.script}\n\nhtml:\n${p.html}`).join("\n\n")}`
