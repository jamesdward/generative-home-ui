# 006: Behaviour-heavy improvise, with keyboard tests

**Date:** 2026-11-27 · **Status:** done · **Branch:** `experiment/improvise-behaviours`

## Question

Experiment 005 found no UI SDK advantage on simple widgets, and predicted any
advantage would show on **behaviour-heavy** widgets: drag and drop,
reordering, type-to-filter and grid navigation. That's where shadcn has no
ready-made component and keyboard support must be written. Does it?

One fairness issue first: UI SDK was released in November 2026, so the model
has never seen its behaviour APIs, while it knows React and Radix well. UI
SDK is designed for agents to *read its docs* (about 400 KB of Markdown ships
in the package). So we tested three arms.

| Arm | What the model gets |
| --- | --- |
| `ui-sdk` | The improvise guide only (as in 005) |
| `ui-sdk+docs` | Plus a server-side `readUiSdkDocs(section)` tool over the package's own docs |
| `react` | React + shadcn/ui + Tailwind (no docs; the model already knows them) |

## What we built

- **`readUiSdkDocs`:** the only server-executed tool. It returns a section of `@ui-sdk/core/docs/core.md` (Focus and Keys, Lists, Drag and Drop, Selection, Text, …), capped at 24k characters, with a note about how globals map in the sandbox.
- **Keyboard probe** (`evals/improvise/keyboard.mjs`): real key presses inside the sandbox via puppeteer. It reports:
  - tab stops
  - unreachable controls
  - composite widgets (lists, grids, pickers…) that respond to arrow keys, by moving focus *or* `aria-activedescendant`
  - whether any key on an item changes what's on screen: all four arrows, Alt/Ctrl/Shift+arrows, Space→arrow→Space, and Enter
- **Probe reference checks** (`keyboard.check.mjs`): five known-good and known-bad widgets across both runtimes must classify correctly before results are trusted.
- **Re-probe** (`reprobe.mjs`): re-renders saved components with no model calls, so earlier runs can be measured again when the probe improves.
- **Four prompts** (`prompts-behaviours.json`), each requiring keyboard support: a chore board with drag between columns, a reorderable bedtime-story list, a type-to-filter recipe picker, and an arrow-key week grid.

## Results

Claude Sonnet 5.5, 4 prompts × 3 arms × 2 runs = 24 turns. Keyboard figures
are from the final probe (re-probed). Raw data, including every component's
source, is in `evals/improvise/results/2026-11-27T22-36-21-940Z*`.

| | UI SDK | **UI SDK + docs** | React + shadcn |
| --- | --- | --- | --- |
| Built and operated by the agent | 8/8 | 8/8 | 8/8 |
| First try | 8/8 | 7/8 (one board took 4 composes) | 8/8 |
| Keys change something on screen | 7/8 | **8/8** | 8/8 |
| Arrow-key widgets that work | 2/4 | **6/6** | 4/4 |
| Unreachable controls | 0 | 0 | 8 (one run) |
| Serious axe violations (avg per run) | 0.3 | 0.3 | 0.5 |
| Time per turn (avg) | 33 s | 63 s | 25 s |
| Tokens per turn (avg) | 125k | **304k** | 115k |
| Docs sections read (avg) | – | 2.4 | – |

### How each arm built keyboard support

Classified from the generated source:

- **UI SDK + docs used UI SDK's behaviours:** `createReorder` and roving focus for the list, grid focus for the planner, and UI SDK's pointer drag helpers. Grids and lists became proper composite widgets with one tab stop and arrow keys.
- **UI SDK without docs hand-wrote everything**: `keydown` handlers and HTML5 drag, with UI SDK used only as a shell (`definePrimitive` + `createParts`). The same approach as the React runs.
- **React hand-wrote** keyboard handling and HTML5 drag too, mostly well. One reorder run put its "Move up/down" buttons at `tabIndex={-1}` (mouse-only), leaving keyboard users a hidden Alt+Arrow shortcut.

### Defects the probe found

- **UI SDK without docs, grid run 1:** 21 separate tab stops, and arrows don't navigate.
- **UI SDK without docs, grid run 2:** arrow keys move a *visual-only* highlight. Focus and `aria-activedescendant` don't change, so screen readers can't follow it.
- **React, reorder run 2:** 8 unreachable move buttons (above).

## Findings

1. **UI SDK's behaviours only help if the model knows them.** Without docs,
   "UI SDK" components were hand-written imitations, with the weakest keyboard
   support of the three arms (2/4 arrow widgets working). With docs, the
   model used the real behaviours and produced the best keyboard support
   (6/6, nothing unreachable, proper composite widgets).
2. **That quality costs about 2.5× in time and tokens.** Reading docs averaged
   2.4 sections per turn, taking turns from about 120k to 300k tokens and 25–33 s to
   63 s. One board run read docs, retried four times, and took 147 s and 571k
   tokens.
3. **React + shadcn was nearly as good, for less.** It worked 8/8 by keyboard
   and 4/4 on arrow widgets, with one reachability flaw. Hand-written
   keyboard handling from a model that knows React well is decent.
4. **The keyboard gap is in composite widgets.** With docs, UI SDK runs chose
   composite patterns more often (6 composites vs 4), e.g. a reorderable
   listbox rather than a list of "move" buttons. That's a stronger keyboard
   model (one tab stop, arrows) and the one the APG recommends for these
   widgets.
5. **Drag and drop wasn't measured.** The probe tests keyboard only.
   Pointer and drag behaviour (HTML5 drag vs UI SDK's pointer drag, touch
   support) matters a lot on a wall touchscreen and needs its own test.
6. **Measurement lessons.** The probe was wrong four times before it was
   right:
   - Radix hands focus on from the group on the next tick.
   - Pickers keep focus in the text box and move `aria-activedescendant`.
   - Chores starting in the last column can only move left.
   - State can change attributes but not text.

   Each was found by reading the generated code, then fixed and checked
   against reference widgets, and all runs were re-probed. Automated
   accessibility numbers need human spot checks.

## What this means for UI SDK (updating 003 and 005)

- **The behaviours are real and they work.** Given the docs, a model that has
  never seen UI SDK built correct composite widgets with it on first contact.
- **But the advantage is "better keyboard semantics at about 2.5× the cost",
  not "better by default".** Without the docs it's no better than plain DOM
  code, and React + shadcn gets most of the way for less.
- **The cost is mostly one-off learning, so it's fixable:**
  - Distil the relevant docs into a short behaviours cheatsheet in the guide.
  - Or cache docs reads across turns.
  - Or, as models are trained on UI SDK, the gap may close by itself.

  A cheatsheet is the obvious next experiment. If it keeps the 6/6 at about
  1.2× cost, UI SDK wins on quality for behaviour-heavy improvisation.

## Next steps

- [ ] A UI SDK behaviours cheatsheet in the guide (`createReorder`, `createRovingFocus`, grid focus, `createTypeahead`, drag), re-run this eval, and compare quality and cost against `ui-sdk+docs`.
- [ ] Pointer, drag and touch tests (puppeteer mouse and touch) for the board and reorder prompts.
- [ ] Probe: report *how* keys act (which pattern), and flag visual-only focus explicitly.

## Cost of this experiment

About 4.7M tokens (24 turns plus a smoke test). The `ui-sdk+docs` arm was half of it.
