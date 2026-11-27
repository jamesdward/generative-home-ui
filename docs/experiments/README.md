# Experiments log

Each entry is one question we tried to answer by building something. Entries
record what was built, how it was tested and what we learned, including
when the answer was "not worth it". The product vision is in
[`../VISION.md`](../VISION.md).

| # | Question | Status | Branch / commit |
| --- | --- | --- | --- |
| [001](001-composition-and-ui-sdk-bridge.md) | Can an agent compose a household screen from a fixed set of modules, then operate it through UI SDK? | Done | `main` (initial) |
| [002](002-ui-sdk-styling-and-blocks.md) | Can the agent use the whole UI SDK component set as general-purpose blocks, in UI SDK's own visual style? | Done | `main` (initial) |
| [003](003-does-ui-sdk-earn-its-place.md) | Does UI SDK add value beyond a structured API? (vision §13) | Findings, no code | — |
| [004](004-improvise.md) | Can the agent invent a new component at runtime from UI SDK behaviours, sandboxed, and then operate it? | Done (first pass) | `experiment/improvise` |
| [005](005-react-vs-ui-sdk-improvise.md) | Improvising with React + shadcn vs UI SDK behaviours: which is more reliable, accessible, operable and cheaper? | Done (first pass): a tie on simple widgets; React slightly faster | `experiment/improvise-react` |
| [006](006-behaviour-heavy-improvise.md) | Behaviour-heavy widgets with keyboard tests: does UI SDK win when behaviours matter? | Done: best keyboard quality *with docs*, at about 2.5× cost | `experiment/improvise-behaviours` |
| [007](007-ui-sdk-cheatsheet.md) | Can a tested cheatsheet replace the docs? | Done: docs-level quality at near-normal cost, the best arm so far (held-out test pending) | `experiment/improvise-cheatsheet` |
| [008](008-held-out-and-fair-cheatsheets.md) | Held-out widgets and a fair React cheatsheet | ⏸ Paused: React catches up on keyboard with equal help; held-out run unfinished | `experiment/final-held-out` |

Known bugs and ideas live in [`../BACKLOG.md`](../BACKLOG.md).
