# Changelog

All notable changes are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
will follow [Semantic Versioning](https://semver.org/) from 1.0. For the
reasoning behind changes, see [`docs/experiments`](docs/experiments/README.md).

## [Unreleased]

### Added

- Experiment 007: a tested UI SDK behaviours cheatsheet (`?cheatsheet=1`) with four patterns (sortable list, grid, picker, board), checked in the sandbox by `evals/improvise/cheatsheet.check.mjs`.
- Experiment 006: a `readUiSdkDocs` server tool (`?docs=1`), a keyboard probe with reference checks, re-probing of saved components, and behaviour-heavy eval prompts.
- Experiment 005: a React + shadcn improvise runtime (`?improviser=react`), an axe accessibility audit in both sandboxes, and a repeatable eval in `evals/improvise/`.
- Improvise (experiment 004): the agent can invent components from UI SDK behaviours. They run in a sandboxed iframe with no network or storage, and the agent operates them through `improvisedSnapshot` / `improvisedAct`.
- Composition engine: layout schema, validator, four templates, registry, presets, history and Back.
- Ten household modules: calendar, weather, shopping, meals, tasks, checklist, itinerary, note, photos, clock (sample data).
- General-purpose `blocks` module: about 30 UI SDK components plus chart, maths and steps.
- Agent: AI SDK 7 route with browser-run tools, and the UI SDK agent bridge (`snapshot` / `query` / `act`).
- WebMCP registration of app tools and UI SDK tools.
- No-model fast path for predictable requests, the idle photo frame, and kiosk URL parameters.
- UI SDK's example styles (vendored), scaled for wall displays.
- Open-source project setup: Apache-2.0 licence, contributing guide, security policy, CI, unit tests.
