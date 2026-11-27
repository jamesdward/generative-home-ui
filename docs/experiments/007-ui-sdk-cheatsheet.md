# 007: A UI SDK behaviours cheatsheet

**Date:** 2026-11-27 · **Status:** done (first pass) · **Branch:** `experiment/improvise-cheatsheet`

## Question

In 006, UI SDK only beat React + shadcn on keyboard quality when the model
could read UI SDK's docs, and that cost about 2.5× the time and tokens. Can a
short cheatsheet of **tested** patterns give the docs-level quality at close
to normal cost?

## What we built

- **Four behaviour patterns** (`src/improvise/cheatsheet-patterns.mjs`), each a complete, small UI SDK component:

  | Pattern | Behaviours |
  | --- | --- |
  | Sortable list | `createReorder` + `createRovingFocus` |
  | Arrow-key grid | `createGridFocus` |
  | Type-to-filter picker | `createListbox` (virtual focus, `aria-activedescendant`) |
  | Board between columns | `createTransfer` |

  The first two were trimmed from 006's working docs-arm output. The picker and board were written from the docs.
- **A check before teaching** (`evals/improvise/cheatsheet.check.mjs`). Every pattern is rendered in the sandbox and must:
  - load with no errors
  - pass the keyboard probe (keys act, arrows work, nothing unreachable)
  - have its agent action succeed

  All four passed. The board was also checked by hand: Space, ←, Space moved a card to another column with focus kept, and the agent's `moveTo` worked.
- **The cheatsheet** (`src/improvise/cheatsheet.ts`): six one-line "key facts" plus the four patterns. About 11k characters (about 3k tokens), against about 180k extra tokens per turn for reading docs. Enabled with `?cheatsheet=1`; eval arm `ui-sdk+cheatsheet`.

## Results

The same four behaviour-heavy prompts as 006, 2 runs each, with Claude Sonnet
5.5. The other arms are from 006. Keyboard figures are re-probed from a
fresh state for every arm.

| Behaviour-heavy widgets (8 each) | UI SDK | UI SDK + docs | **UI SDK + cheatsheet** | React + shadcn |
| --- | --- | --- | --- | --- |
| First try | 8/8 | 7/8 | **8/8** | 8/8 |
| Used UI SDK behaviours | 0/8 | 4/8 | **8/8** | – |
| Keys change something on screen | 7/8 | 8/8 | **8/8** | 8/8 |
| Arrow-key widgets that work | 2/4 | 6/6 | **6/6** | 4/4 |
| Unreachable controls | 0 | 0 | **0** | 8 |
| Serious axe violations (total) | 2 | 2 | **1** | 4 |
| Time per turn (avg) | 33 s | 63 s | **23 s** | 25 s |
| Tokens per turn (avg) | 125k | 304k | **138k** | 115k |
| Output tokens (avg) | 4.1k | 8.7k | **2.7k** | 2.9k |
| Code written (avg chars) | 5,142 | 6,811 | **4,226** | 4,458 |

## Findings

1. **The cheatsheet got docs-level quality at near-normal cost.** It matched
   the docs arm on keyboard (8/8, 6/6, nothing unreachable) with the fewest
   accessibility violations of any arm. It used 55% fewer tokens than the docs
   arm, and was the *fastest* arm (23 s).
2. **It's the only arm that reliably used UI SDK's behaviours (8/8).** Even
   with full docs, the model used them half the time and hand-wrote the
   board and picker. Worked examples beat reference docs.
3. **Against React + shadcn: better keyboard quality for about 20% more tokens**,
   and slightly faster and less code to write. This is the first result
   where UI SDK clearly earns its place for invented components.
4. **Measurement note.** One picker initially scored "arrows don't work".
   The agent had typed "Fish pie" into the filter to choose it, leaving one
   option, so arrows had nowhere to go. Re-probing from a fresh state (as for
   006) shows it works. Keyboard checks must start from a known state.

## Caveats: read before concluding

- **Teaching to the test.** The four patterns map one-to-one onto the four
  prompts (board → transfer, list → reorder, picker → listbox, grid → grid
  focus). The model mostly *adapted* a pattern rather than designing one.
  That's the intended use of a cheatsheet, but it says nothing yet about
  widgets the cheatsheet doesn't cover. **A held-out prompt set is needed**
  (e.g. a tree, a multi-select, a timeline slider, tabs with closable tabs).
- **React got no cheatsheet.** The comparison is "UI SDK with tested
  patterns" against "React from memory". A React cheatsheet (say, dnd-kit or
  Radix patterns) might lift React too. The fair version gives both one.
- **Small sample.** 8 turns per arm, one model, prompts written by us.

## What this means

UI SDK's behaviours are worth it **when the model is given working examples
of them**. Its docs alone don't get used reliably, and without either the
model writes plain DOM code. For Home, a maintained, tested pattern library
is the practical way to use UI SDK for improvised widgets, and keeping it
tested is cheap (`cheatsheet.check.mjs`, no model calls).

Revised position on UI SDK (see 003, 005, 006):
- Composing designed modules: optional.
- Agents operating UI: useful, especially for outside agents.
- Invented simple widgets: no advantage.
- Invented behaviour-heavy widgets with a tested cheatsheet: the best option
  we've measured, pending the held-out test.

## Next steps

- [ ] Held-out prompts (widgets the cheatsheet doesn't cover). Does quality generalise?
- [ ] A fair React arm with an equivalent cheatsheet.
- [ ] Load the cheatsheet only when improvising (it's currently in every improvise request).

## Cost

About 1.1M tokens (8 turns).
