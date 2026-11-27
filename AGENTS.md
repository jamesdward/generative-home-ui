<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Working on Home

Read `docs/VISION.md` for intent and `CONTRIBUTING.md` for conventions. Key rules for agents:

- **Run `npm run check` before you finish** (format, lint, typecheck, tests). Run `npm run build` for anything touching routes or config.
- **The app must work without a model key.** Don't make basic interactions depend on the agent.
- **The agent writes layouts, not code.** New capabilities go through the schema (`src/lib/composition/schema.ts`), the catalogue (`catalog.ts`) and the registry. Never let the model emit JSX.
- **Labels are the agent's API.** UI SDK's bridge addresses controls by accessible name. Keep labels short, unique per panel and free of row metadata.
- **Privacy.** Never add real household data. Changes to `src/lib/agent/context.ts` change what's sent to model providers, so call them out. Never send photos.
- **Vendored styles** in `src/styles/ui-sdk` stay byte-for-byte with upstream. Put overrides in `wall-scale.css` or `src/app/globals.css`.
- **UI SDK is beta.** Check the installed docs in `node_modules/@ui-sdk/react/docs/` rather than memory. Same for AI SDK (`node_modules/ai/docs/`) and Next.js (`node_modules/next/dist/docs/`).
- **Experiments** live on `experiment/<slug>` branches and get a write-up in `docs/experiments/`.
