import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { chartData } from "./charts"
import { addDays, resolveRange, weekStart } from "./dates"
import { seedHousehold } from "./seed"

describe("dates", () => {
  it("finds Monday as the start of the week", () => {
    expect(weekStart("2026-11-27")).toBe("2026-11-23") // Friday → Monday
    expect(weekStart("2026-11-23")).toBe("2026-11-23")
    expect(weekStart("2026-11-29")).toBe("2026-11-23") // Sunday stays in its week
  })

  it("crosses month boundaries", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01")
  })

  it("resolves named ranges", () => {
    expect(resolveRange("week", "2026-11-27")).toHaveLength(7)
    expect(resolveRange("nextWeek", "2026-11-27")[0]).toBe("2026-11-30")
    expect(resolveRange("weekend", "2026-11-27")).toEqual(["2026-11-28", "2026-11-29"])
  })
})

describe("chartData", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 27, 9, 0))
  })
  afterEach(() => vi.useRealTimers())

  it("counts done vs open jobs per person from local data", () => {
    const h = seedHousehold()
    const { series, legend } = chartData(h, "tasksByPerson")
    expect(legend).toEqual(["Done", "Open"])
    const total = series.reduce((n, s) => n + s.value + (s.rest ?? 0), 0)
    expect(total).toBe(h.tasks.filter((t) => t.assignee).length)
  })

  it("counts planned dinners for the week", () => {
    const { series } = chartData(seedHousehold(), "mealsPlanned")
    expect(series[0].value + (series[0].rest ?? 0)).toBe(7)
  })
})
