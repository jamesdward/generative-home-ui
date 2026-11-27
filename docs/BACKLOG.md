# Backlog

Known bugs, rough edges and ideas, collected from using the prototype. Newest
learning wins: if an experiment changes the picture, update this list.
Experiments are in [`experiments/`](experiments/README.md).

## Known bugs and rough edges

### Layout and design
- [ ] The top bar overflows at about 1280 px wide (the WebMCP badge gets cut off). It needs a compact mode.
- [ ] Hero panels with little content leave large empty areas (e.g. an itinerary). Templates should size to content when there's not much of it.
- [ ] The secondary column scrolls rather than fitting. Compact panels sometimes clip.
- [ ] The calendar's range control is cramped in narrow columns.
- [ ] After an agent change, a segmented control's highlight can lag behind the selected item (observed mid-transition; unconfirmed).

### Interaction
- [ ] "Ask a person first" uses `window.confirm`, and "Save view" uses `window.prompt`. Neither is touch-friendly on a wall display.
- [ ] Agent turns take 12–25 s, and the only feedback is small activity badges. It needs clearer progress, or ideally streaming partial layouts.
- [ ] Layout and control changes happen silently and look the same, so it's hard to tell what the agent did (experiment 001). Ideas: highlight what the agent touched; suggest-then-confirm (`stageChanges`).
- [ ] Only the last assistant reply is shown, and it lingers until the next request.

### Blocks and improvise
- [ ] No "records" block: lists people and agents can append to (e.g. film-night history). Today these get baked into the layout as static tables.
- [ ] Improvised UI drifts from the design system (own colours, overlapping text).
- [ ] Improvised state isn't persisted; a reload resets it.
- [ ] Inside an improvised primitive, `act` can't press buttons by their text. Everything must be an `agent.actions` method (documented in the guide).
- [ ] The improvise guide is sent on every request (cost). Load it only when needed.

### Dev experience
- [ ] The Turbopack dev server sometimes serves stale CSS after edits. Restart `npm run dev` if styles don't update.
- [ ] One low-severity `npm audit` advisory in a dependency (not yet triaged).

## Before running on real hardware

From the "would this work on the real thing?" discussion. Nothing here
depends on Claude Code: the app is a Next.js server plus a browser, calling a
model through AI Gateway.

- [ ] **Shared household data.** Data lives in each browser's `localStorage`, so every screen is its own household. It needs a server-side store (e.g. SQLite on the device).
- [ ] **Authentication.** Anyone on the network can use it and trigger paid model calls. Keep it off the public internet until this exists.
- [ ] **Offline behaviour.** Presets, touch and the local intent router work without internet. Free-form requests and improvising need a model (or a local model).
- [ ] **Performance on a Raspberry Pi.** Untested. Watch improvised panels (an iframe plus about 500 KB of runtime each) and the photo slideshow.
- [ ] **Browser version.** It needs a recent Chromium (`@scope`, `light-dark()`, CSS nesting).
- [ ] **Cost.** About 10k tokens of context per request, more when improvising.
- [ ] **Kiosk setup.** Chromium kiosk mode, `npm run build && npm start`, the key in the server's `.env.local`, and `?view=` for boot.

## Ideas

- [ ] Held-out improvise prompts (widgets the cheatsheet doesn't cover), to test whether 007's result generalises.
- [ ] A React cheatsheet for a fair comparison with 007.
- [ ] Pointer, drag and touch tests for improvised widgets (006 measured keyboard only).
- [ ] Guides: an `aria-label` must contain the visible text (the most common a11y violation in 005).
- [ ] Cut per-request instructions (about 106k tokens per turn). This is the biggest cost lever.

- [ ] Plain app tools for predictable actions (`setShoppingItem`, `setMeal`, `setBlockValue`), so the core doesn't depend on the UI SDK bridge (experiment 003 decision).
- [ ] Promote improvised components people like into reviewed catalogue modules.
- [ ] A privacy dial (private / standard / full) with stand-in IDs for event titles.
- [ ] Local models via Ollama, compared side by side with Claude.
- [ ] A phone-agent relay (MCP server, then the screen's browser) with QR pairing and per-person permissions.
- [ ] A lighter catalogue for small models.
