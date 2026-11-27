import { compositionSchema, type Composition, type Panel } from "./schema"

/**
 * The layout engine's rules. Schema validation catches shape errors; these
 * rules catch compositions that are valid JSON but poor screens. Problems are
 * either fixed silently (normalised) or reported back to the agent so it can
 * try again.
 */

export type ValidationResult = { ok: true; composition: Composition; notes: string[] } | { ok: false; errors: string[] }

const MAX_PANELS = 6

export function validateComposition(input: unknown): ValidationResult {
  const parsed = compositionSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`),
    }
  }

  const c = structuredClone(parsed.data)
  const notes: string[] = []
  let secondary = c.secondary ?? []

  // Photo frame mode is photos only, nothing else competes for attention.
  if (c.template === "frame") {
    const photos = [...c.primary, ...secondary].find((p) => p.module === "photos")
    if (!photos) return { ok: false, errors: ["template 'frame' needs a photos panel."] }
    if (c.primary.length + secondary.length > 1) notes.push("Frame shows photos only; other panels were dropped.")
    return { ok: true, composition: { ...c, primary: [photos], secondary: [] }, notes }
  }

  // Unique ids: later duplicates get a suffix so state doesn't collide.
  const seen = new Set<string>()
  const dedupe = (p: Panel): Panel => {
    let id = p.id
    let n = 2
    while (seen.has(id)) id = `${p.id}-${n++}`
    seen.add(id)
    if (id !== p.id) notes.push(`Renamed duplicate panel id '${p.id}' to '${id}'.`)
    return { ...p, id }
  }
  c.primary = c.primary.map(dedupe)
  secondary = secondary.map(dedupe)

  const total = c.primary.length + secondary.length
  if (total > MAX_PANELS) {
    secondary = secondary.slice(0, Math.max(0, MAX_PANELS - c.primary.length))
    notes.push(`Trimmed to ${MAX_PANELS} panels so the screen stays calm.`)
  }

  // Template-specific shape.
  if (c.template === "focus" && c.primary.length > 1) {
    secondary = [...c.primary.slice(1), ...secondary].slice(0, 4)
    c.primary = c.primary.slice(0, 1)
    notes.push("Focus has one hero panel; extra primary panels moved to the strip.")
  }
  if (c.template === "columns" && secondary.length) {
    c.primary = [...c.primary, ...secondary].slice(0, 3)
    secondary = []
    notes.push("Columns has no secondary region; panels were merged into columns (max 3).")
  }

  // Hero emphasis belongs in the primary region.
  secondary = secondary.map((p) => (p.emphasis === "hero" ? { ...p, emphasis: "standard" } : p))

  return { ok: true, composition: { ...c, secondary }, notes }
}
