import { addDays, today } from "./dates"

/**
 * Deterministic sample forecast. Seeded by location + date so it is stable
 * across reloads. Swap for a real weather provider later.
 */

export type Condition = "sun" | "cloud" | "partly" | "rain" | "showers" | "wind"

export interface DayForecast {
  date: string
  high: number
  low: number
  condition: Condition
  rainChance: number
  summary: string
}

const summaries: Record<Condition, string> = {
  sun: "Bright and clear",
  partly: "Sunny spells",
  cloud: "Grey and mild",
  showers: "Scattered showers",
  rain: "Rain most of the day",
  wind: "Breezy, dry",
}

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function forecast(location: string, days = 7, from = today()): DayForecast[] {
  const conditions: Condition[] = ["sun", "partly", "partly", "cloud", "showers", "rain", "wind"]
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(from, i)
    const h = hash(`${location.toLowerCase()}:${date}`)
    const condition = conditions[h % conditions.length]
    const high = 7 + (h % 9)
    const low = high - 4 - ((h >> 4) % 4)
    const rainChance =
      condition === "rain" ? 80 + ((h >> 8) % 15) : condition === "showers" ? 45 + ((h >> 8) % 30) : (h >> 8) % 25
    return { date, high, low, condition, rainChance, summary: summaries[condition] }
  })
}
