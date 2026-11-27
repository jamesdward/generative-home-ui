# 002: UI SDK styling + general-purpose blocks

**Date:** 2026-11-27 · **Status:** done

## Question

If we expose (nearly) the whole UI SDK component set to the agent, how far
does "show me X" get without new household modules? And can the screen look
like UI SDK's own modernist defaults instead of a custom theme?

## What we built

- **Styling.** UI SDK's example stylesheets, copied unmodified into
  `src/styles/ui-sdk` (Apache-2.0), scoped by `data-example` on the app root.
  `wall-scale.css` sizes the tokens up for a wall display. The app layer is
  Geist, neutral, hairlines, with person colours as the only colour.
- **`blocks` module.** About 30 block types in one discriminated union:
  - Content: heading, text, stat, table, chart, maths (KaTeX), steps (with
    one-at-a-time reveal), timeline, meter, progress, people, badges,
    accordion, tabs, collapsible, separator.
  - Controls: checkbox, switch, toggle, slider, number, rating, select, radio,
    segmented, input, textarea, date, time, plus `button` (sends a prompt back
    to the assistant).
- Control values persist per panel. **Charts name a local data source**
  (`tasksByPerson`, `mealsPlanned`…), so the screen computes the numbers and
  the model never sees them.
- Left out on purpose: overlays and plumbing (dialog, popover, tooltip, menu,
  field…). They are behaviours *inside* blocks, not things to place.

## How we tested

Scripted a "Homework help" composition (fractions with steps + reveal, a jobs
chart, a settings panel). One `act` call pressed "Show next step", set a
rating, moved a slider and changed a segmented control, all by label, with no
wiring added for the new block types.

## Findings

- New block types were agent-operable as soon as they rendered. This is
  UI SDK's clearest win so far.
- The composition schema roughly doubled (about 16 KB to 30 KB of JSON
  schema). That's fine for Claude, but a concern for small local models.
- Charts computed from a local source are the right pattern: private,
  always correct, and live.
- Maths homework is really a *capability* (data source + vision + teaching
  content), not a layout problem. The blocks only cover the presentation.
