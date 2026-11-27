import { resolveRange, fmt } from "./dates"
import type { Household } from "./types"
import type { chartSources } from "../composition/blocks"

/**
 * Chart data computed on the device. The agent names a source; it never sees
 * (or invents) the numbers.
 */

export interface Series {
  label: string
  value: number
  /** Optional second value drawn as the remainder of the bar (e.g. open vs done). */
  rest?: number
}

export function chartData(
  h: Household,
  source: (typeof chartSources)[number],
): { series: Series[]; legend?: [string, string] } {
  const week = resolveRange("week")
  switch (source) {
    case "tasksByPerson":
      return {
        legend: ["Done", "Open"],
        series: h.members.map((m) => {
          const mine = h.tasks.filter((t) => t.assignee === m.id)
          return { label: m.name, value: mine.filter((t) => t.done).length, rest: mine.filter((t) => !t.done).length }
        }),
      }
    case "eventsByPerson":
      return {
        series: h.members.map((m) => ({
          label: m.name,
          value: h.events.filter((e) => week.includes(e.date) && e.members.includes(m.id) && e.kind !== "school")
            .length,
        })),
      }
    case "eventsByDay":
      return {
        series: week.map((d) => ({
          label: fmt.shortWeekday(d),
          value: h.events.filter((e) => e.date === d && e.kind !== "school").length,
        })),
      }
    case "shoppingStatus": {
      const done = h.shopping.filter((s) => s.done).length
      return { legend: ["Got", "To get"], series: [{ label: "Shopping", value: done, rest: h.shopping.length - done }] }
    }
    case "mealsPlanned": {
      const planned = week.filter((d) => h.meals.find((m) => m.date === d)?.recipeId).length
      return {
        legend: ["Planned", "Not yet"],
        series: [{ label: "Dinners", value: planned, rest: week.length - planned }],
      }
    }
  }
}
