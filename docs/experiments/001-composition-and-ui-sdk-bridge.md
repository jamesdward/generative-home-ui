# 001: Composition + UI SDK agent bridge

**Date:** 2026-11-27 · **Status:** done

## Question

Can an AI agent take a set of well-designed modules and reliably compose
useful screens from natural language, then operate those screens? (Vision §11)

## What we built

- **Two layers.** `composeLayout` (the agent writes a JSON layout, validated
  by the layout engine, never React code) and UI SDK's `snapshot` / `query`
  / `act` (the agent operates rendered controls by label).
- 10 household modules: calendar, weather, shopping, meals, tasks, checklist,
  itinerary, note, photos, clock. Sample data only.
- 4 templates (split, focus, columns, frame), validator rules and 4
  hand-designed presets.
- AI SDK 7 route on the server. Every tool runs in the browser.
- WebMCP: UI SDK's `registerTools` plus our own tools via
  `document.modelContext.registerTool`.
- No-model fast path (local intent router), history and Back, idle → photo
  frame, `?view=` and `?theme=` for kiosk boot.
- Privacy: an explicit, minimal context projection is sent to the model.
  Photos are never sent.

## How we tested

Scripted tool calls in headless Chrome (puppeteer-core), then a real model
(Claude Sonnet 5.5 via AI Gateway) once a key was added.

- One `act` call: tick "Milk", set "Monday dinner", type and add "Eggs"
  (5 steps, all OK).
- A wrong label ("Tomorrow dinner") returned an error that listed the real
  labels, so the agent can correct itself in one retry.
- `data-agent-confirm` on "Clear ticked" made the bridge ask the person.
- An invalid composition (frame without photos) was rejected with a reason.

## Findings

- Composition through a schema works and is easy to validate. The design
  system stays in control.
- Accessible names *are* the agent's API. Row metadata leaking into a
  checkbox label ("Fish pie mix Fish pie") made the agent's job harder.
  Fixed with an explicit `aria-label`.
- Label collisions across panels are resolved by section ("Today > Calendar
  range"), as long as each panel is a labelled region.
- **People found it futuristic but confusing.** Layout changes and control
  changes look the same and happen silently. Ideas: highlight what the agent
  touches (`subscribe` + `elementOf`), and suggest-then-confirm
  (`stageChanges`).

## Bugs found while using it

- The photo frame had no visible exit: a hover rule targeted a sibling. Fixed,
  and Escape now leaves the frame too.
- The Turbopack dev server served stale CSS after edits. Restarting fixed it.
