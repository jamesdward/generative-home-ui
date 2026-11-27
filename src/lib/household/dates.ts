/** Local-date helpers. Everything is a yyyy-mm-dd string in the household's local time. */

export function isoDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export function parseIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(iso: string, n: number): string {
  const d = parseIso(iso)
  d.setDate(d.getDate() + n)
  return isoDate(d)
}

export function today(): string {
  return isoDate(new Date())
}

/** Monday of the week containing `iso`. */
export function weekStart(iso: string): string {
  const d = parseIso(iso)
  const dow = (d.getDay() + 6) % 7
  return addDays(iso, -dow)
}

export function rangeDays(start: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addDays(start, i))
}

export type DateRange = "today" | "tomorrow" | "week" | "nextWeek" | "weekend"

export function resolveRange(range: DateRange, from = today()): string[] {
  switch (range) {
    case "today":
      return [from]
    case "tomorrow":
      return [addDays(from, 1)]
    case "week":
      // The rest of this week, plus enough days to always show seven.
      return rangeDays(from, 7)
    case "nextWeek":
      return rangeDays(addDays(weekStart(from), 7), 7)
    case "weekend": {
      const sat = addDays(weekStart(from), 5)
      return [sat, addDays(sat, 1)]
    }
  }
}

const dayFmt = new Intl.DateTimeFormat("en-GB", { weekday: "long" })
const shortDayFmt = new Intl.DateTimeFormat("en-GB", { weekday: "short" })
const longFmt = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
})
const dayMonthFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
})

export const fmt = {
  weekday: (iso: string) => dayFmt.format(parseIso(iso)),
  shortWeekday: (iso: string) => shortDayFmt.format(parseIso(iso)),
  long: (iso: string) => longFmt.format(parseIso(iso)),
  dayMonth: (iso: string) => dayMonthFmt.format(parseIso(iso)),
  relative: (iso: string, from = today()) => {
    if (iso === from) return "Today"
    if (iso === addDays(from, 1)) return "Tomorrow"
    if (iso === addDays(from, -1)) return "Yesterday"
    return dayFmt.format(parseIso(iso))
  },
}
