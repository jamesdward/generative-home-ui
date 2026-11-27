# Contributing to Home

Thanks for helping. Home is an experiment in agent-composed interfaces for the
home, built in the open. Read [`docs/VISION.md`](docs/VISION.md) first: it
explains what we're trying to learn, and most decisions trace back to it.

## Getting started

```bash
nvm use            # Node 22+ (see .nvmrc)
npm install
cp .env.example .env.local   # optional: add AI_GATEWAY_API_KEY
npm run dev
```

Everything except free-form requests works **without a model key**. Please
keep it that way: AI must never be required for basic household tasks (vision §8).

## Before you open a PR

```bash
npm run check      # format, lint, typecheck, unit tests (same as CI)
npm run build
```

CI runs the same commands on every pull request.

## How the code is organised

The architecture section of the [README](README.md#how-it-fits-together)
has the map. The short version:

- **Composition** (`src/lib/composition`): the layout schema, the validator, presets and the module catalogue.
- **Modules** (`src/components/modules`): one component per module, built on UI SDK.
- **Agent** (`src/lib/agent`, `src/app/api/compose`): tools, context sent to the model, and WebMCP.

### Adding a module

1. Add a variant to `panelSchema` in `src/lib/composition/schema.ts`.
2. Describe it for the agent in `src/lib/composition/catalog.ts`. Include the labels of any controls it exposes.
3. Build the component in `src/components/modules/`, inside `PanelShell`.
4. Register it in `src/components/canvas/registry.tsx`.
5. If it has layout rules, add them to `validate.ts` with a test.

The canvas and the validator core shouldn't need to change. If they do, open
an issue first.

### Labels are an API

UI SDK's agent bridge finds controls by their accessible names. A good label
is short, unique within its panel, and stable: "Monday dinner", not
"Select 3". Don't put row metadata inside a control's name. See `CheckRow`.

## Experiments

Most work here answers a question. For anything exploratory:

1. Open an **Experiment** issue with the question and how you'll know.
2. Work on a branch named `experiment/<slug>`.
3. Add `docs/experiments/NNN-<slug>.md` covering what you built, how you tested it and what you learned, including negative results. Update the index in `docs/experiments/README.md`.

An experiment that shows something *isn't* worth it is a successful
experiment.

## Privacy rules

Household data is personal. In this repository:

- **No real household data**: no real names, events, addresses or photos in code, fixtures, screenshots or issues. Use the Hartleys in `seed.ts`.
- **What the model sees is reviewed.** Changes to `src/lib/agent/context.ts`, or anything else that adds data to a model request, must say what is now sent and why.
- **Photos are never sent to a model** unless a person explicitly asks for it.

## Commits

We use [Conventional Commits](https://www.conventionalcommits.org/):
`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`, and `experiment:`
for exploratory work. Keep commits focused; explain the *why* in the body.

## AI-assisted contributions

Welcome. This project is partly about working with agents. Please:

- Say in the PR which parts were AI-assisted.
- Review and understand everything you submit; you're responsible for it.
- Agents working in this repo should read [`AGENTS.md`](AGENTS.md).

## Licence

By contributing, you agree your contributions are licensed under the
[Apache License 2.0](LICENSE), the same as the project. Under section 5 of
the licence, no separate CLA is needed.

## Code of conduct

Everyone taking part is expected to follow our
[Code of Conduct](CODE_OF_CONDUCT.md).
