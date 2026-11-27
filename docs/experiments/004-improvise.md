# 004: Improvise — agent-invented components

**Date:** 2026-11-27 · **Status:** done (first pass) · **Branch:** `experiment/improvise`

## Question

When nothing in the catalogue fits, can the agent **invent** a component at
runtime from UI SDK behaviours, render it safely, and then operate it like
any other control? This is the case where experiment 003 concluded UI SDK
should matter most.

## What we built

- **`improvised` panel.** The agent supplies a `script`, which defines a primitive
  with `core.definePrimitive` and registers it with `web.createParts` (UI SDK's
  Web Components renderer), plus `html` that uses it. The built-in `ui-*`
  elements are available too.
- **Sandbox.** An iframe with `sandbox="allow-scripts"` (opaque origin) and a
  CSP of `default-src 'none'`. Scripts and styles may load only from
  `/improvise/` or inline. No `unsafe-eval`, no network, no images from the web.
- **Runtime bundle.** `src/improvise/runtime.ts` is bundled by esbuild to
  `public/improvise/runtime.js` (about 500 KB, 175 KB gzipped): UI SDK core +
  Web Components + agent bridge. UI SDK's styles are bundled alongside, so
  improvised UI matches the app.
- **Relay.** The agent bridge runs *inside* the sandbox. The app talks to it
  over `postMessage` via two tools: `improvisedSnapshot` (loaded? errors?
  components) and `improvisedAct`.
- **Guidance.** `src/improvise/guide.ts` gives the model the rules plus one
  worked example (a pocket-money jar), and that example is the one we tested.
  Improvising is described as a last resort, after modules and blocks.
- The panel is visibly labelled "Improvised · sandboxed", with a dashed
  frame and errors shown on screen.

## How we tested

1. **Scripted.** The money-jar primitive rendered, appeared in the sandbox's
   snapshot with its own actions (`add`, `spend`), and `improvisedAct` changed
   its value (£3.50 → £5.50).
2. **Escape probes**, run from inside the sandbox:
   - reading the app's `localStorage` was blocked (SecurityError)
   - accessing `parent.document` was blocked (SecurityError)
   - `fetch("https://example.com")` was blocked by the CSP
3. **Unit tests** (`sandbox.test.ts`): CSP shape, no `unsafe-eval`, and the
   agent's code and html can't close the script tag to break out.
4. **Real model** (Claude Sonnet 5.5 via AI Gateway, through the actual
   composer):
   - *"Make a spinner that picks which of the kids empties the dishwasher
     tonight, then spin it"*: Claude **improvised** a `dish-spinner` primitive
     (animated wheel, `spin` action, live result text), called
     `improvisedSnapshot` (ready, no errors), then `improvisedAct` to spin it,
     and reported the result. It worked first time, twice. About 24 s and
     3–4 model calls.
   - *"Iris and Theo take turns choosing the Friday film… record that Iris
     chose tonight"*: Claude **didn't** improvise. It built the tracker from
     existing blocks (stat, segmented control, table, input) in 12 s and 2
     calls. That's the right call under the "last resort" rule.

## Findings

- **It works, and behaviours are why.** The generated spinner had roles,
  live-region announcements and an agent action, and the model never wrote
  focus or ARIA plumbing by hand. UI SDK's "behaviours, not components" pitch
  holds up for runtime generation.
- **Invent-then-operate closes the loop.** The agent built a control and used
  it in the same turn, through the same bridge as everything else.
- **Every capability must be an action.** The bridge operates a custom
  primitive through its `agent.actions`, not by pressing buttons inside it
  (`press` with button text found nothing). The guide now says so.
- **Design drift.** The spinner used its own colours (tan and blue) instead
  of the neutral palette, and its result text slightly overlapped the wheel.
  Improvised UI is noticeably less polished than the design system. That's
  why it's labelled.
- **The hierarchy works.** Modules, then blocks, then improvising. The model
  picked blocks when they were enough.
- **Gap found: records.** The film tracker's "past picks" is a static table
  baked into the layout. Blocks have no way to append records, so next week
  needs the agent to re-compose. A small "collection" block (rows people and
  agents can add to, persisted) would fix this without improvising.
- **Improvised state isn't persisted.** The sandbox has no storage by design,
  so a reload resets the jar. Persisting would need a narrow, explicit
  postMessage API.

## Open questions

- Should improvised components that people like be **promoted**: saved as
  code, reviewed, and added to the catalogue as real modules? That's the
  natural path from "improvised" to "designed".
- Cost and latency. Improvising sends a large instruction block (the guide)
  on every request. It could be loaded only when needed, e.g. through a
  separate tool that returns the guide.
- Is an iframe per panel too heavy for a Raspberry Pi with several improvised
  panels? Not measured yet.

## Files

`src/improvise/{runtime,sandbox,guide}.ts`, `scripts/build-improvise.mjs`,
`src/components/modules/ImprovisedModule.tsx`, and the improvised tools in
`src/lib/agent/{tool-defs,bridge}.ts`.
