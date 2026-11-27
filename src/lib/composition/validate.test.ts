import { describe, expect, it } from "vitest"
import { z } from "zod"
import { builtInPresets } from "./presets"
import { compositionSchema } from "./schema"
import { validateComposition } from "./validate"

const calendar = { id: "calendar", module: "calendar" as const }
const shopping = { id: "shopping", module: "shopping" as const }
const photos = { id: "photos", module: "photos" as const }

describe("validateComposition", () => {
  it("accepts every built-in preset unchanged", () => {
    for (const [name, preset] of Object.entries(builtInPresets)) {
      const r = validateComposition(preset)
      expect(r.ok, name).toBe(true)
      if (r.ok) expect(r.notes, name).toEqual([])
    }
  })

  it("reports schema errors with a path, so the agent can retry", () => {
    const r = validateComposition({
      title: "x",
      rationale: "y",
      template: "split",
      primary: [{ id: "a", module: "nope" }],
    })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.errors.join(" ")).toMatch(/primary\.0/)
  })

  it("rejects a frame without photos", () => {
    const r = validateComposition({ title: "x", rationale: "y", template: "frame", primary: [calendar] })
    expect(r).toEqual({ ok: false, errors: ["template 'frame' needs a photos panel."] })
  })

  it("keeps only the photos panel in a frame", () => {
    const r = validateComposition({
      title: "x",
      rationale: "y",
      template: "frame",
      primary: [calendar, photos],
      secondary: [shopping],
    })
    expect(r.ok && r.composition.primary).toEqual([photos])
    expect(r.ok && r.composition.secondary).toEqual([])
  })

  it("renames duplicate panel ids instead of letting state collide", () => {
    const r = validateComposition({
      title: "x",
      rationale: "y",
      template: "split",
      primary: [calendar],
      secondary: [calendar],
    })
    expect(r.ok && r.composition.secondary?.[0].id).toBe("calendar-2")
  })

  it("moves extra primary panels into the strip for focus", () => {
    const r = validateComposition({ title: "x", rationale: "y", template: "focus", primary: [calendar, shopping] })
    expect(r.ok && r.composition.primary.map((p) => p.id)).toEqual(["calendar"])
    expect(r.ok && r.composition.secondary?.map((p) => p.id)).toEqual(["shopping"])
  })

  it("merges secondary panels into columns, three at most", () => {
    const four = ["a", "b", "c", "d"].map((id) => ({ id, module: "note" as const, heading: id, body: id }))
    const r = validateComposition({
      title: "x",
      rationale: "y",
      template: "columns",
      primary: four.slice(0, 2),
      secondary: four.slice(2),
    })
    expect(r.ok && r.composition.primary.map((p) => p.id)).toEqual(["a", "b", "c"])
  })

  it("demotes hero emphasis outside the primary region", () => {
    const r = validateComposition({
      title: "x",
      rationale: "y",
      template: "split",
      primary: [calendar],
      secondary: [{ ...shopping, emphasis: "hero" }],
    })
    expect(r.ok && r.composition.secondary?.[0].emphasis).toBe("standard")
  })
})

describe("compositionSchema", () => {
  it("exports to JSON Schema for WebMCP and other tool consumers", () => {
    const json = z.toJSONSchema(compositionSchema) as { properties: Record<string, unknown> }
    expect(Object.keys(json.properties)).toEqual(["title", "rationale", "template", "theme", "primary", "secondary"])
  })
})
