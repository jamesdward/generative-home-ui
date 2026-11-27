import { z } from "zod"
import { blockSchema } from "./blocks"

/**
 * The composition contract. This is the only thing the agent writes: a
 * structured description of the screen, never React code. The layout engine
 * (validate.ts) normalises it and the canvas renders it from the registry.
 *
 * "The agent controls composition. The design system controls quality."
 */

export const memberId = z.enum(["sam", "alex", "iris", "theo"])
const range = z.enum(["today", "tomorrow", "week", "nextWeek", "weekend"])

const base = {
  id: z
    .string()
    .describe(
      "Short stable id for this panel, e.g. 'meals' or 'bristol-packing'. Reuse ids to keep state when re-composing.",
    ),
  title: z.string().max(40).optional().describe("Optional heading override. Keep it short and human."),
  emphasis: z
    .enum(["hero", "standard", "compact"])
    .optional()
    .describe("Visual weight. hero = large type, generous spacing. compact = dense summary."),
}

export const panelSchema = z.discriminatedUnion("module", [
  z.object({
    ...base,
    module: z.literal("calendar"),
    range: range.optional().describe("Which days to show. Default 'week'."),
    members: z.array(memberId).optional().describe("Only show events involving these people. Omit for everyone."),
    prioritise: z.array(memberId).optional().describe("Sort these people's events first within each day."),
    kinds: z
      .array(z.enum(["school", "activity", "appointment", "social", "work", "household"]))
      .optional()
      .describe("Only show these event kinds."),
  }),
  z.object({
    ...base,
    module: z.literal("weather"),
    location: z.string().optional().describe("Place name. Defaults to home."),
    days: z.number().int().min(1).max(7).optional().describe("Number of days. 1 = single day focus."),
    from: z.enum(["today", "tomorrow"]).optional(),
  }),
  z.object({
    ...base,
    module: z.literal("shopping"),
    showCompleted: z.boolean().optional(),
  }),
  z.object({
    ...base,
    module: z.literal("meals"),
    range: z.enum(["today", "week", "nextWeek"]).optional().describe("Default 'week'."),
    showIngredients: z.boolean().optional(),
  }),
  z.object({
    ...base,
    module: z.literal("tasks"),
    members: z.array(memberId).optional(),
    showCompleted: z.boolean().optional(),
  }),
  z.object({
    ...base,
    module: z.literal("checklist"),
    title: z.string().max(40).describe("Checklist name, e.g. 'Packing for Bristol'."),
    items: z.array(z.string().max(60)).min(1).max(14).describe("Items to tick off, short phrases."),
  }),
  z.object({
    ...base,
    module: z.literal("itinerary"),
    title: z.string().max(40),
    stops: z
      .array(
        z.object({
          time: z.string().max(12).describe("e.g. '08:30' or 'Midday'"),
          label: z.string().max(50),
          detail: z.string().max(90).optional(),
        }),
      )
      .min(1)
      .max(8),
  }),
  z.object({
    ...base,
    module: z.literal("note"),
    heading: z.string().max(60),
    body: z.string().max(280),
  }),
  z.object({
    ...base,
    module: z.literal("photos"),
    album: z
      .enum(["summer", "family", "autumn"])
      .optional()
      .describe("summer = Summer in Cornwall holiday; family = everyday; autumn = autumn walks."),
    interval: z.number().int().min(4).max(60).optional().describe("Seconds per photo."),
  }),
  z.object({
    ...base,
    module: z.literal("blocks"),
    title: z.string().max(40),
    blocks: z
      .array(blockSchema)
      .min(1)
      .max(14)
      .describe(
        "General-purpose content and controls, stacked top to bottom. Use for anything the other modules don't cover.",
      ),
  }),
  z.object({
    ...base,
    module: z.literal("improvised"),
    title: z.string().max(40),
    html: z
      .string()
      .max(6000)
      .describe(
        "Markup placed inside #root. Use your custom elements and/or built-in ui-* elements. Label every control.",
      ),
    script: z
      .string()
      .max(8000)
      .describe(
        "JavaScript run as a module after the runtime loads. Globals: core (UI SDK behaviours: definePrimitive, createChange, createRovingFocus, createSelection, …), web ({ createParts, wrappedButton, wrappedChild }), root (the #root element). Define primitives and register them with web.createParts BEFORE they're needed; the html is inserted after this script runs.",
      ),
  }),
  z.object({
    ...base,
    module: z.literal("clock"),
    greeting: z.string().max(60).optional().describe("Optional line under the time, e.g. 'Morning, Hartleys'."),
  }),
])

export const compositionSchema = z.object({
  title: z.string().max(40).describe("Short name for this view, e.g. 'Food for next week'."),
  rationale: z
    .string()
    .max(140)
    .describe("One sentence shown on screen explaining why the view looks like this. Calm, plain English."),
  template: z
    .enum(["split", "focus", "columns", "frame"])
    .describe(
      "split: one or two primary panels (~2/3 width) + secondary column. focus: one hero panel with a strip of secondary panels below. columns: 2-3 equal columns of primary panels. frame: fullscreen photo frame (photos panel only).",
    ),
  theme: z.enum(["day", "evening"]).optional().describe("evening = darker, calmer palette."),
  primary: z.array(panelSchema).min(1).max(3),
  secondary: z.array(panelSchema).max(4).optional(),
})

export type Panel = z.infer<typeof panelSchema>
export type PanelOf<M extends Panel["module"]> = Extract<Panel, { module: M }>
export type Composition = z.infer<typeof compositionSchema>
export type ModuleName = Panel["module"]
