# 008: Held-out widgets, and a fair React cheatsheet

**Date:** 2026-11-27 · **Status:** ⏸ paused (model credits ran out mid-run) · **Branch:** `experiment/final-held-out`

## Question

Experiment 007's UI SDK cheatsheet won on behaviour-heavy widgets, with two caveats:
1. **Fairness:** React got no equivalent cheatsheet.
2. **Teaching to the test:** the four patterns matched the four prompts.

This experiment answers both:
- Give React an equivalent cheatsheet and re-run the covered prompts.
- Run both cheatsheets on held-out widgets that neither covers.

## What's built (complete)

- **React cheatsheet** (`src/improvise/cheatsheet-react-patterns.mjs`, `cheatsheet-react.ts`): the same four widgets (sortable list, grid, picker, board), with the same agent actions, hand-written following the WAI-ARIA Authoring Practices. All four pass `cheatsheet.check.mjs --runtime react`, the same check the UI SDK patterns pass. The board was also checked by hand: Space, ←, Space moves a card between columns and focus is kept.
- `?cheatsheet=1` now picks the cheatsheet for the active runtime.
- **Held-out prompts** (`evals/improvise/prompts-heldout.json`): a collapsible tree, a multi-select list, a menu button and a two-handle range slider. None of them appears in either cheatsheet.
- **Keyboard probe:** now also counts `aria-expanded` (tree branches) and `aria-valuenow` (sliders) as on-screen changes. All reference checks still pass (5/5 probe, 4/4 + 4/4 cheatsheet patterns).

## Results so far

**Part 1: React + cheatsheet on the covered prompts (complete, 8 turns).**
Raw data: `evals/improvise/results/2026-11-27T23-09-06-648Z.*` (in-run probe; not
yet re-probed from a fresh state like 006/007).

| Covered prompts (8 each) | UI SDK + cheatsheet (007) | React + cheatsheet |
| --- | --- | --- |
| Built and operated | 8/8 | 8/8 |
| Arrow-key widgets working | 6/6 | 6/6 |
| Unreachable controls | 0 | 0 |
| Runs with any serious a11y issue | 1 | 5 |
| Time per turn (avg) | 23 s | 20 s |
| Tokens per turn (avg) | 138k | 127k |

Early reading: with equal help, **React catches up on keyboard behaviour**
(6/6, nothing unreachable) and is slightly cheaper and faster. UI SDK still
had fewer accessibility violations (1 run vs 5). The violation types haven't
been analysed yet.

**Part 2: held-out widgets (incomplete).** Only 2 of 16 turns finished before
credits ran out, both "tree" with UI SDK + cheatsheet: both built and
operated, and one of the two had working arrow navigation (in-run probe).
Not enough to conclude anything.

## To resume

```bash
npm run dev   # with AI_GATEWAY_API_KEY set
node evals/improvise/run.mjs --url http://localhost:3000 --prompts prompts-heldout.json --arms ui-sdk+cheatsheet,react+cheatsheet --runs 2
node evals/improvise/reprobe.mjs results/2026-11-27T23-09-06-648Z.json --url http://localhost:3000
```

About 2M tokens for the held-out run. Then:
- re-probe the held-out results
- analyse the a11y violation types from part 1
- write the findings and an overall conclusion across experiments 001–008
