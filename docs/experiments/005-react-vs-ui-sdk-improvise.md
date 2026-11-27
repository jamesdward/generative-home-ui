# 005: Improvise with React + shadcn vs UI SDK behaviours

**Date:** 2026-11-27 · **Status:** done (first pass) · **Branch:** `experiment/improvise-react`

## Question

Experiment 003 predicted that UI SDK's real value is when agents **invent**
components: buildless code, accessibility by construction, and a standard way
for the agent to operate what it built. Does that show up when we measure it
against the obvious alternative, React + shadcn/ui?

## What we built

- **A second improvise runtime** (`src/improvise/react/`):
  - React 19, 17 real shadcn/ui components (new-york-v4, from the official registry, MIT) and Tailwind v4 compiled in the browser.
  - The model writes JSX defining `function App()`. The *app* compiles it with sucrase before it enters the sandbox, so string evaluation stays blocked.
- **The "without UI SDK" operating convention:** `useAgentActions(label, actions, state)`, about 40 lines. The snapshot lists registered components, and `act` calls their actions by label.
- **Same sandbox, same rules.** Identical CSP and relay. The guides (`guide.ts`, `guide-react.ts`) match rule for rule and use the same worked example.
- **A switch:** `?improviser=react|ui-sdk`, plus `?improvise=force` (evaluation only) so every run exercises the runtime.
- **A repeatable eval** (`evals/improvise/`): five prompts through the real composer in headless Chrome. It measures build success, first-try success, operation, axe-core violations inside the sandbox, time, model calls, tokens and code size. The audit was validated against a deliberately broken component in both runtimes.

## Results

Claude Sonnet 5.5 via AI Gateway, 5 prompts × 2 runtimes × 2 runs = 20 turns.
The countdown was re-run after a measurement fix (see below). Raw data,
including every generated component's source, is in
`evals/improvise/results/`.

| | UI SDK | React + shadcn |
| --- | --- | --- |
| Built | 10/10 | 10/10 |
| First try (one compose, no errors) | 10/10 | 10/10 |
| Operated by the agent | 10/10 | 10/10 |
| Runs with any a11y violation | 3 | 4 |
| Serious/critical violations (total) | 3 | 5 |
| Time per turn (avg) | 22 s | 19 s |
| Output tokens (avg) | 2,345 | 1,826 |
| Code written, script + html (avg chars) | 2,809 | 2,373 |
| Total tokens per turn (avg) | 106k | 108k |

Prompts: dishwasher spinner, pocket-money jar, bedtime sticker chart, rotating
chore rota, countdown to Grandma's visit with a checklist.

## Findings

1. **Both work, reliably.** 20/20 built first time and were operated. For
   small, self-contained widgets, the runtime choice didn't affect success.
2. **My "buildless means less code" prediction was wrong.** React + shadcn
   needed about 15% less code, about 20% fewer output tokens and was about 15%
   faster. shadcn's components are higher level, while `definePrimitive`
   (state, api, slots, agent key, `createParts`) is more verbose for simple
   widgets.
3. **Accessibility: roughly a tie.** Almost every violation was
   `label-content-name-mismatch` in *both* runtimes: an `aria-label` that
   doesn't contain the visible text (e.g. "Add £1.50 for tidying room" on a
   button reading "+£1.50 tidy room"). That's a model habit, not a library
   property. React had one colour-contrast issue. "Accessible by
   construction" didn't measurably help for these widgets.
4. **The home-made convention was enough.** About 40 lines of
   `useAgentActions` matched UI SDK's bridge for operating improvised
   components (10/10).
5. **One interesting behavioural difference (small sample).** On the
   countdown, both UI SDK runs *split* the job: they improvised the countdown
   but used the design system's own **checklist module** for "things to show
   Grandma", then ticked it with the main page's `act`. Both React runs built
   everything inside the sandbox. With UI SDK, the same operating vocabulary
   (`act` / `improvisedAct`) covers designed and improvised UI, which may make
   mixing feel natural. n=2, so a signal, not a conclusion.
6. **Measurement lesson.** The first run scored those UI SDK countdowns as
   "not operated" because the harness only counted `improvisedAct`. The
   screenshot showed the task done well. The harness now counts any
   successful operation and records the tool sequence. Check screenshots,
   not just numbers.
7. **Cost is dominated by instructions.** About 106k tokens per turn (about 26k
   per model call): the household context, catalogue and improvise guide go
   with every request. The generated code is about 2% of that. Trimming
   instructions matters far more than runtime choice.

## What this means for UI SDK (updating 003)

For **simple invented widgets**, UI SDK showed no measurable advantage over
React + shadcn, and was slightly slower and more verbose. Its claimed
advantages (behaviours, a standard bridge) weren't exercised by these
prompts: a spinner or a jar needs no roving focus, typeahead or drag and drop.

The fair next test is **behaviour-heavy widgets**, where shadcn has no
ready-made component and the model must hand-write interaction:
- drag chores between children
- a keyboard-reorderable list
- a filterable picker with typeahead
- a grid with arrow-key navigation

Add **keyboard tests** (tab, arrows, Enter) alongside axe, because axe
doesn't check whether interaction works. If UI SDK doesn't win there either,
the case for it in Home rests only on operating *designed* modules and
outside agents (003).

## Next steps

- [ ] Eval round 2: behaviour-heavy prompts plus keyboard checks.
- [ ] Both guides: "an `aria-label` must contain the visible text". This would remove most violations in both runtimes. Change it *after* round 2 so the comparison stays fair.
- [ ] Trim per-request instructions (load the improvise guide only when needed). That's the biggest cost lever.

## Files

`src/improvise/react/` (runtime, shadcn ui, utils), `src/improvise/guide-react.ts`,
`src/improvise/setting.ts`, `src/improvise/axe.ts`, `src/improvise/sandbox.ts`
(both document builders and the shared relay), `evals/improvise/`.
