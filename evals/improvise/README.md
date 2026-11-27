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
