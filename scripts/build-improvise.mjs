// Bundles everything the improvise sandboxes load into public/improvise/.
// Runs before dev and build (see package.json). Output is gitignored.
import { copyFile, mkdir } from "node:fs/promises"
import { build } from "esbuild"

const out = "public/improvise"
await mkdir(out, { recursive: true })
const common = { bundle: true, format: "esm", target: "es2022", minify: true, logLevel: "warning" }

await Promise.all([
  // UI SDK runtime (experiment 004)
  build({ ...common, entryPoints: ["src/improvise/runtime.ts"], outfile: `${out}/runtime.js` }),
  build({ ...common, entryPoints: ["src/styles/ui-sdk/index.css"], outfile: `${out}/ui-sdk.css`, format: undefined }),
  // React + shadcn runtime (experiment 005)
  build({
    ...common,
    entryPoints: ["src/improvise/react/runtime.tsx"],
    outfile: `${out}/runtime-react.js`,
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
  }),
  // Accessibility audit, loaded on demand by both sandboxes
  build({ ...common, entryPoints: ["src/improvise/axe.ts"], outfile: `${out}/axe.js` }),
  copyFile("node_modules/@tailwindcss/browser/dist/index.global.js", `${out}/tailwind.js`),
])
