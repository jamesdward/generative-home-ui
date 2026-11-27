import { patterns } from "./cheatsheet-react-patterns.mjs"

/**
 * React + shadcn behaviours cheatsheet (experiment 008): the same four widgets
 * as the UI SDK cheatsheet, so both runtimes get equal help. Every pattern is
 * proven by `evals/improvise/cheatsheet.check.mjs --runtime react`.
 */
interface Pattern {
  id: string
  when: string
  script: string
}

export const improviseCheatsheetReact = `## Keyboard behaviours cheatsheet
For behaviour-heavy components, start from the matching pattern below. Each one is tested in this sandbox: keyboard support, focus and agent actions all work. Adapt names, data and styling; keep the behaviour wiring.

Key facts (WAI-ARIA Authoring Practices):
- Composite widgets (lists, grids, toolbars, trees) get ONE tab stop: tabIndex 0 on the current item, -1 on the rest (roving tabindex). Arrow keys move it and call .focus() in an effect, only after keyboard use so focus is never stolen.
- Reorder and move between lists by keyboard: Space/Enter picks up (aria-selected or aria-pressed), arrows move, Space/Enter drops, Escape cancels. Announce moves in an aria-live region.
- Pickers keep focus in the input (role="combobox") and point aria-activedescendant at the highlighted option's id. Options have role="option" and an id.
- Grids: role grid > row > gridcell; arrows move in two dimensions; Enter/Space act on the cell.
- Drag and drop: HTML5 draggable + onDragStart/onDragOver/onDrop, always alongside the keyboard path.

${(patterns as Pattern[]).map((p) => `### ${p.id}: ${p.when}\nscript:\n${p.script}\n\nhtml: ""`).join("\n\n")}`
