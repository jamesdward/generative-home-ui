# Home

An open-source, agent-native interface for the home. Status: early experiment.

Phase 1 prototype of the vision in [`docs/VISION.md`](docs/VISION.md): an agent
composes a family display from a fixed set of well-designed modules, then
operates those modules through Vercel's [UI SDK](https://ui-sdk.dev) agent
bridge. The same tools are published to browser agents through WebMCP.

```bash
cp .env.example .env.local   # add AI_GATEWAY_API_KEY
npm install
npm run dev                  # http://localhost:3000
```

Without a key, everything except free-form requests still works: touch
interaction, the preset chips, and requests the local intent router
recognises ("photos", "meals", "next week", saved view names).

Kiosk URLs: `/?view=morning`, `/?view=photos&theme=evening`.

## How it fits together

```
 person ──"Let's sort food for next week"──▶ Composer (useChat)
                                                │
                    local intent router ◀───────┤ predictable? apply instantly, no model
                                                ▼
                         /api/compose (AI SDK 7, model on the server)
                                                │ tool calls (none execute on the server)
               ┌────────────────────────────────┼───────────────────────────────┐
               ▼                                ▼                               ▼
   composeLayout / applyPreset /        snapshot / query / act          (same tools via WebMCP
   savePreset / goBack                  UI SDK agent bridge              for browser agents:
   → layout engine validates            → operates the rendered          document.modelContext)
   → canvas renders from registry         controls by label
```

Two layers, on purpose:

| Layer | Who writes it | What it controls |
| --- | --- | --- |
| **Composition** (`composeLayout`) | the agent, as JSON matching `compositionSchema` | which modules, template, hierarchy, config. Never React code. |
| **Operation** (UI SDK `act`) | the agent, by control label | ticking items, picking a dinner, switching a calendar range, adding to the list |

"The agent controls composition. The design system controls quality."

### Where things live

| Path | What |
| --- | --- |
| `src/lib/composition/schema.ts` | The composition contract (Zod). One source for the AI tool, WebMCP's JSON schema and the renderer's types. |
| `src/lib/composition/validate.ts` | Layout-engine rules that go beyond the schema: frame = photos only, panel limits, template shape, duplicate ids. Errors go back to the agent so it can retry. |
| `src/lib/composition/catalog.ts` | Agent-facing module contract: what each module shows, where it fits, and which UI SDK controls it exposes. |
| `src/lib/composition/presets.ts` | Hand-designed views. These are the baseline to compare against agent output. |
| `src/components/modules/*` | The modules, built on UI SDK primitives (Checkbox, Select, SegmentedControl, Carousel, Input, Button). |
| `src/lib/composition/blocks.ts` + `BlocksModule.tsx` | General-purpose blocks (about 30 UI SDK components plus chart, maths and steps) for anything the household modules don't cover. Control values persist, and the agent operates them by label. |
| `src/styles/ui-sdk/` | UI SDK's own example styles, copied unmodified (Apache-2.0), plus `wall-scale.css` to size them for a wall display. |
| `src/components/canvas/` | Template renderer + registry (module name → component). |
| `src/lib/agent/bridge.ts` | `createAgent()` bridge, app-tool executors, WebMCP registration, permission policy. |
| `src/lib/agent/context.ts` | The explicit, minimal household projection sent to the model. Photos are never included. |
| `src/app/api/compose/route.ts` | Orchestration: instructions + tool declarations. |

To add a module: schema variant + catalog entry + component + registry line.
The canvas and validator don't change.

## Trying WebMCP

`registerTools` (UI SDK) plus our own `registerTool` calls publish `snapshot`,
`query`, `act`, `composeLayout`, `applyPreset`, `savePreset`, `goBack` and
`getHousehold` whenever the browser exposes `document.modelContext`. The
WebMCP chip in the top bar lights up when it does.

- **Chrome:** enable "WebMCP for testing" at `chrome://flags` (146+), or use the origin trial (149+).
- **ChatGPT desktop:** open the app in its built-in browser, then use **Site tools**.

Then try: *"Use the page's tools: compose a view for a rainy Sunday indoors."*

From devtools: `agent.snapshot()`, `await agent.act({ steps: [{ ref: "Milk", action: "setChecked", args: [true] }] })`, `runAppTool("applyPreset", { name: "photos" }, "agent")`.

## Permissions

- Anything the agent does is visible and reversible: "Back" restores the previous screen (20-step history).
- `data-agent-confirm` marks consequential controls, for example "Clear ticked". The bridge asks the person before it runs them.
- The composer input is `data-agent-hidden`.

## Status / known gaps

- Sample data only: calendar, weather and photos (picsum placeholders). Phase 2 swaps in Google Calendar, a weather API and a local photo library.
- The confirm prompt is `window.confirm`. A wall display needs an on-screen prompt.
- The agent loop has been checked with scripted tool calls in a headless browser. Answer quality depends on the model you configure.

## Experiments

Each question we've tried to answer is written up in
[`docs/experiments`](docs/experiments/README.md), including the ones whose
answer was "not worth it".

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Please report
security issues privately ([SECURITY.md](SECURITY.md)). Everyone taking part
follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Licence

[Apache License 2.0](LICENSE). Includes UI SDK's example styles (Apache-2.0,
Vercel, Inc.); see [NOTICE](NOTICE).
