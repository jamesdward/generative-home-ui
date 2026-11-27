import { readFile } from "node:fs/promises"
import path from "node:path"

/**
 * Server-side access to UI SDK's own Markdown docs, which ship in the
 * package for agents to read (experiment 006). The model has never seen UI
 * SDK's behaviour APIs, so this is how it's meant to learn them.
 */

export const docSections = [
  "All Behaviors",
  "Compose Behaviors",
  "Focus and Keys",
  "Selection",
  "Lists",
  "Drag and Drop",
  "Dragging and Resizing",
  "Handle Changes",
  "Text",
  "Define a Primitive",
] as const

const MAX_CHARS = 24_000
let cache: string | null = null

async function coreDocs() {
  cache ??= await readFile(path.join(process.cwd(), "node_modules/@ui-sdk/core/docs/core.md"), "utf8")
  return cache
}

export async function readUiSdkDocs(section: string): Promise<string> {
  const docs = await coreDocs()
  const start = docs.indexOf(`\n# ${section}\n`)
  if (start < 0) return `No section "${section}". Sections: ${docSections.join(", ")}.`
  const next = docs.indexOf("\n# ", start + 3)
  const body = docs.slice(start + 1, next < 0 ? undefined : next)
  const note =
    "Note: in the sandbox, import nothing. `@ui-sdk/core` exports are on `core`, and the Web Components renderer is `web` (createParts, wrappedButton, wrappedChild). React/Vue/Svelte examples don't apply; use web.createParts.\n\n"
  return note + (body.length > MAX_CHARS ? `${body.slice(0, MAX_CHARS)}\n\n[truncated]` : body)
}
