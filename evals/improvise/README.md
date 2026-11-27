# Improvise eval (experiment 005)

Compares the two improvise runtimes on the same requests:

- **ui-sdk:** the agent writes plain JS with UI SDK behaviours (`definePrimitive` + Web Components) and operates it through UI SDK's agent bridge.
- **react:** the agent writes JSX with shadcn/ui components and Tailwind, and operates it through a `useAgentActions` convention (what you'd build without UI SDK).

Both run in the same sandbox, with the same rules, the same worked example
(a pocket-money jar), the same model and the same household context.
Improvisation is forced (`?improvise=force`) so every run exercises the
runtime, even when blocks would do.

## What's measured

| Metric | How |
| --- | --- |
| Built | The improvised panel loaded with no errors after the agent's turn |
| First try | Built with one compose and no errors reported along the way |
| Operated | The agent's `improvisedAct` call succeeded |
| Accessibility | axe-core violations inside the sandbox (serious + critical counted) |
| Time, model calls, tokens | Wall time of the turn, `/api/compose` requests, and the usage the route reports |
| Code size | Characters of script the model wrote |

## Keyboard (experiment 006)

`keyboard.mjs` presses real keys inside the sandbox. It reports tab stops,
unreachable controls, composite widgets that respond to arrows (by focus or
`aria-activedescendant`), and whether some key changes what's on screen.
Before trusting results, run the reference checks:

```bash
node evals/improvise/keyboard.check.mjs --url http://localhost:3000
```

When the probe changes, re-measure saved runs with no model calls:

```bash
node evals/improvise/reprobe.mjs results/<stamp>.json --url http://localhost:3000
```

## Cheatsheet (experiment 007)

The patterns in `src/improvise/cheatsheet-patterns.mjs` are taught to the
model with `?cheatsheet=1`. Prove they still work after changing them or
upgrading UI SDK (no model calls):

```bash
node evals/improvise/cheatsheet.check.mjs --url http://localhost:3000
```

## Arms

`--arms ui-sdk,ui-sdk+docs,ui-sdk+cheatsheet,react`. `+docs` gives the
model the `readUiSdkDocs` tool (`?docs=1`). `+cheatsheet` adds the tested
patterns to the guide (`?cheatsheet=1`). `--prompts prompts-behaviours.json` uses
the behaviour-heavy set.

## Running it

```bash
npm run dev                       # with AI_GATEWAY_API_KEY set
node evals/improvise/run.mjs --runs 2 --url http://localhost:3000
# options: --only <prompt id>, --runtimes ui-sdk,react, CHROME_PATH=…
```

It costs real tokens (about 100k per turn with the current instructions).
Each run writes `results/<timestamp>.json` (including the generated source)
and a Markdown summary. Screenshots go to `results/screens/` (gitignored).

Caveat: it's a small sample with one model, so treat the differences as
signals, not proof.
