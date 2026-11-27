import { z } from "zod"

/**
 * General-purpose blocks: UI SDK's base components (plus chart and maths),
 * for anything the household modules don't cover. The agent fills them in;
 * the design system styles them.
 *
 * Overlays and plumbing (dialog, popover, tooltip, menu, field, label…) are
 * behaviours *inside* blocks, not things to place on a screen, so they
 * aren't listed here.
 */

const label = z.string().min(1).max(60).describe("Visible label. Also how the agent addresses this control later.")
const options = z.array(z.string().max(40)).min(2).max(8)
const short = z.string().max(400)

export const chartSources = [
  "tasksByPerson",
  "eventsByPerson",
  "eventsByDay",
  "shoppingStatus",
  "mealsPlanned",
] as const

export const blockSchema = z.discriminatedUnion("type", [
  // ── Content ──
  z.object({ type: z.literal("heading"), text: z.string().max(80) }),
  z.object({ type: z.literal("text"), text: short.describe("Plain text. Blank lines separate paragraphs.") }),
  z.object({
    type: z.literal("stat"),
    label,
    value: z.string().max(20),
    hint: z.string().max(60).optional(),
  }),
  z.object({
    type: z.literal("table"),
    columns: z.array(z.string().max(30)).min(1).max(6),
    rows: z
      .array(z.array(z.string().max(60)))
      .min(1)
      .max(12),
  }),
  z.object({
    type: z.literal("chart"),
    title: z.string().max(60).optional(),
    source: z
      .enum(chartSources)
      .optional()
      .describe(
        "Computed on the device from live household data (preferred, private, always correct): tasksByPerson = done vs open jobs per person; eventsByPerson / eventsByDay = this week; shoppingStatus = got vs to get; mealsPlanned = this week planned vs not.",
      ),
    data: z
      .array(z.object({ label: z.string().max(24), value: z.number() }))
      .max(12)
      .optional()
      .describe("Inline data, only when no source fits."),
  }),
  z.object({
    type: z.literal("math"),
    tex: z.string().max(300).describe("KaTeX/LaTeX expression, e.g. '\\frac{3}{4} + \\frac{1}{8}'"),
  }),
  z.object({
    type: z.literal("steps"),
    title: z.string().max(60).optional(),
    reveal: z
      .boolean()
      .optional()
      .describe("Show one step at a time behind a 'Show next step' button. Use for teaching."),
    items: z
      .array(
        z.object({
          title: z.string().max(80),
          detail: z.string().max(240).optional(),
          tex: z.string().max(200).optional(),
        }),
      )
      .min(1)
      .max(8),
  }),
  z.object({
    type: z.literal("timeline"),
    items: z
      .array(z.object({ time: z.string().max(16), title: z.string().max(60), detail: z.string().max(120).optional() }))
      .min(1)
      .max(8),
  }),
  z.object({
    type: z.literal("meter"),
    label,
    value: z.number(),
    min: z.number().optional(),
    max: z.number().optional(),
  }),
  z.object({ type: z.literal("progress"), label, value: z.number(), max: z.number().optional() }),
  z.object({ type: z.literal("people"), members: z.array(z.enum(["sam", "alex", "iris", "theo"])).min(1) }),
  z.object({ type: z.literal("badges"), items: z.array(z.string().max(30)).min(1).max(10) }),
  z.object({
    type: z.literal("accordion"),
    items: z
      .array(z.object({ title: z.string().max(60), body: short }))
      .min(1)
      .max(6),
  }),
  z.object({
    type: z.literal("tabs"),
    label,
    items: z
      .array(z.object({ label: z.string().max(24), body: short }))
      .min(2)
      .max(5),
  }),
  z.object({ type: z.literal("collapsible"), title: z.string().max(60), body: short }),
  z.object({ type: z.literal("separator") }),

  // ── Controls (people and agents can both use them; values persist) ──
  z.object({ type: z.literal("checkbox"), label, checked: z.boolean().optional() }),
  z.object({ type: z.literal("switch"), label, checked: z.boolean().optional() }),
  z.object({ type: z.literal("toggle"), label, pressed: z.boolean().optional() }),
  z.object({
    type: z.literal("slider"),
    label,
    min: z.number(),
    max: z.number(),
    step: z.number().optional(),
    value: z.number().optional(),
  }),
  z.object({
    type: z.literal("number"),
    label,
    min: z.number().optional(),
    max: z.number().optional(),
    value: z.number().optional(),
  }),
  z.object({
    type: z.literal("rating"),
    label,
    max: z.number().int().min(3).max(10).optional(),
    value: z.number().optional(),
  }),
  z.object({ type: z.literal("select"), label, options, value: z.string().optional() }),
  z.object({ type: z.literal("radio"), label, options, value: z.string().optional() }),
  z.object({ type: z.literal("segmented"), label, options: options.max(5), value: z.string().optional() }),
  z.object({ type: z.literal("input"), label, placeholder: z.string().max(60).optional() }),
  z.object({ type: z.literal("textarea"), label, placeholder: z.string().max(60).optional() }),
  z.object({ type: z.literal("date"), label, value: z.string().optional().describe("yyyy-mm-dd") }),
  z.object({ type: z.literal("time"), label, value: z.string().optional().describe("HH:MM") }),
  z.object({
    type: z.literal("button"),
    label,
    prompt: z.string().max(200).describe("Pressing it sends this to you, the assistant, as if the person said it."),
  }),
])

export type Block = z.infer<typeof blockSchema>
export type BlockOf<T extends Block["type"]> = Extract<Block, { type: T }>
