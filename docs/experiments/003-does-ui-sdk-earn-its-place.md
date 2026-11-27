# 003: Does UI SDK add value beyond a structured API?

**Date:** 2026-11-27 · **Status:** findings from building 001 and 002, no new code

This answers the question in vision §13.

## What UI SDK is (and isn't)

UI SDK (vercel-labs/ui, beta) is a library of **behaviours**: focus,
selection, popups, drag and drop, typeahead. Components are composed from them
with `definePrimitive`. On top sits an **agent bridge** (`snapshot` /
`query` / `act`) that can read and operate any UI SDK component by its label.
`registerTools` publishes the bridge over WebMCP.

It is **not** a generative UI engine. Every piece of composition (the schema,
validator, registry and renderer) is our code, and would be identical with
shadcn/ui.

## Findings

| Concern | UI SDK's contribution | Without it (e.g. shadcn) |
| --- | --- | --- |
| Composing screens | none | same |
| Specific actions we foresaw (tick an item, set a dinner) | `act` by label | one app tool each; easy here because we own all the state |
| Pure UI state (filters, tabs, ranges) | free | make it part of the layout config instead |
| New or generated controls being agent-operable | automatic | a tool per control type |
| Agents we didn't build (browser agents via WebMCP) | can drive every control, with no tools written | only hand-written tools; otherwise screen-reading and clicking |
| Agents *inventing* components | tested behaviours, accessible by default, operable at once | the model hand-writes ARIA, keyboard and focus handling |

- **WebMCP is a transport, not a capability.** It publishes whatever tools a
  page registers. shadcn + WebMCP + our app tools covers everything we
  anticipated. UI SDK adds coverage of what we *didn't* anticipate.
- "Outside agents" means **agents we didn't build**, not other people. For
  Home that's the household's own browser assistants, or phone agents through
  a relay. A phone needs a normal MCP server anyway; WebMCP only reaches an
  agent in the same browser as the page.
- WebMCP doesn't give "full control": only registered tools, behind the
  browser's prompt, our `allow`, `data-agent-confirm` and
  `data-agent-hidden`. But `act` reaches everything that isn't marked, so
  safe defaults matter.

## Conclusion

- For an app that **composes** screens and **owns its state**, UI SDK's
  agent bridge is optional. Plain app tools are simpler and testable, and
  they work over WebMCP and MCP alike.
- UI SDK earns its place when **unknown agents** must operate the UI, and
  most clearly when agents **invent** components. Behaviours let generated
  UI be accessible and agent-operable without hand-written plumbing.

## Decision

Keep UI SDK, because Home intends to explore agent-invented UI (experiment
004). Also add plain app tools for predictable actions, so the core doesn't
depend on the bridge. *(App tools: still to do.)*

## Addendum (after experiment 004): does UI SDK enable the sandbox?

No. The sandbox (iframe with an opaque origin, CSP, `postMessage` relay) is
ours, and any library can run inside it. Claude artifacts and v0 already run
model-written React and shadcn-style UI in similar sandboxes.

What UI SDK changed is what runs *inside* it:

| | UI SDK | shadcn (React + Radix + Tailwind) |
| --- | --- | --- |
| What the model writes | Plain JS + HTML, runs as-is | JSX + Tailwind classes; needs a transpiler, React, Radix and a Tailwind build in the sandbox |
| Novel widgets (not in the library) | Composes tested behaviours (roles, focus, live regions) via `definePrimitive` | Hand-written state and accessibility |
| The agent operating what it built | Standard bridge, immediately (`agent.actions`) | A home-made convention and relay |

**Revised conclusion:** UI SDK makes invented components *buildless,
accessible by construction and agent-operable through a standard interface*.
It's a convenience and quality advantage, not an enabling one. Experiment 005
measures it.
