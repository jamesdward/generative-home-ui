import type { ModuleName } from "./schema"

/**
 * The component registry's agent-facing contract: what each module shows,
 * where it fits, and which UI SDK controls it exposes once rendered (so the
 * agent can plan `act` steps by label without a snapshot first).
 *
 * The React implementations live in components/modules and are mapped in
 * components/canvas/registry.tsx. Adding a module = schema entry + catalog
 * entry + component. The engine doesn't change.
 */

export interface ModuleContract {
  module: ModuleName
  shows: string
  bestIn: string
  controls: string[]
}

export const catalog: ModuleContract[] = [
  {
    module: "calendar",
    shows: "Family agenda grouped by day, colour-coded by person. Filterable by person and event kind.",
    bestIn: "primary for planning; secondary/compact for context",
    controls: [
      'Segmented control "Calendar range" (Today, Tomorrow, This week, Next week, Weekend) — setValue',
      'Select "Show events for" (Everyone, Sam, Alex, Iris, Theo) — setValue',
    ],
  },
  {
    module: "weather",
    shows: "Forecast for a place: big current-day reading plus following days, rain chance.",
    bestIn: "secondary, or primary when the request is about a day out",
    controls: [],
  },
  {
    module: "shopping",
    shows: "Shared shopping list with checkboxes; add box to type new items.",
    bestIn: "secondary next to meals, or primary for a shop",
    controls: [
      'Checkbox per item, labelled by item name (e.g. "Milk") — setChecked',
      'Input "Add to shopping list" — setValue, then press button "Add item"',
      'Button "Clear ticked" — press',
    ],
  },
  {
    module: "meals",
    shows: "Dinner plan, one row per day, each a select from the household recipe book, with cooking times.",
    bestIn: "primary for meal planning",
    controls: [
      'Select per day labelled "<Weekday> dinner" (e.g. "Monday dinner") with recipe names — setValue with a recipe name',
      'Button "Add ingredients to list" — press, adds every planned meal\'s ingredients to shopping',
    ],
  },
  {
    module: "tasks",
    shows: "Household jobs with assignee and due day, as checkboxes.",
    bestIn: "secondary; primary for a 'jobs' view",
    controls: ["Checkbox per task labelled by task title — setChecked"],
  },
  {
    module: "checklist",
    shows: "An ad-hoc checklist you author: packing list, morning routine, party prep. Big touch targets.",
    bestIn: "primary for routines; secondary for packing lists",
    controls: ["Checkbox per item labelled by item text — setChecked"],
  },
  {
    module: "itinerary",
    shows: "A timeline of stops for a day out or event you author (time, label, detail).",
    bestIn: "primary for trips and days out",
    controls: [],
  },
  {
    module: "note",
    shows: "Editorial callout with a heading and a short paragraph. Reminders, tips, context.",
    bestIn: "secondary",
    controls: [],
  },
  {
    module: "photos",
    shows: "Photo slideshow from an album. In 'frame' template it is the whole screen.",
    bestIn: "frame template; occasionally a secondary panel",
    controls: ['Carousel "Photos" — next, previous, setPage', 'Play toggle "Slideshow" — press'],
  },
  {
    module: "blocks",
    shows:
      "A panel you build from general-purpose blocks: heading, text, stat, table, chart (prefer a local 'source' over inline data), math (LaTeX), steps (reveal: true for teaching one step at a time), timeline, meter, progress, people, badges, accordion, tabs, collapsible, separator; controls: checkbox, switch, toggle, slider, number, rating, select, radio, segmented, input, textarea, date, time, and button (sends its prompt back to you). Prefer a dedicated module when one fits; use blocks for everything else.",
    bestIn: "anywhere; one blocks panel can hold a small, focused tool or explainer",
    controls: [
      "Each control block is addressable by its label — setChecked, setValue, press, etc. Values persist and people can change them too; read them with snapshot.",
      'steps with reveal: Button "Show next step" — press',
    ],
  },
  {
    module: "improvised",
    shows:
      "LAST RESORT: a component you invent, when no module or block can do the job (e.g. a chore spinner, a pocket-money jar, a turn-taking wheel). Runs sandboxed: no network, no storage, no household data — put any data it needs directly in the code. Visibly marked as improvised.",
    bestIn: "primary or secondary; keep it small and single-purpose",
    controls: [
      "Whatever you build. Give every control an aria-label and list agent actions in the primitive's agent key. Then call improvisedSnapshot to check it loaded, and improvisedAct to operate it.",
    ],
  },
  {
    module: "clock",
    shows: "Large time and date with an optional greeting line.",
    bestIn: "secondary or the first panel of a morning view",
    controls: [],
  },
]
