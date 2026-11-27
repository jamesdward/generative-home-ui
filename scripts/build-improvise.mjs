// Bundles the sandbox runtime and stylesheet for improvised components into
// public/improvise/. Runs before dev and build (see package.json).
import { build } from "esbuild"

await build({
  entryPoints: ["src/improvise/runtime.ts"],
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  outfile: "public/improvise/runtime.js",
  logLevel: "warning",
})

await build({
  entryPoints: ["src/styles/ui-sdk/index.css"],
  bundle: true,
  minify: true,
  outfile: "public/improvise/ui-sdk.css",
  logLevel: "warning",
})
