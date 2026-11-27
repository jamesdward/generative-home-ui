import type { Composition } from "../composition/schema"

/**
 * The no-model path. Predictable requests ("photos", "meals", "next week")
 * resolve locally, instantly and offline. Anything else goes to the agent.
 * Returns null when it isn't confident.
 */
export function localIntent(text: string, presets: Record<string, Composition>): Composition | null {
  const t = text.toLowerCase().trim()

  // Saved views by exact name: "sunday planning", "show sunday planning view"
  for (const [key, preset] of Object.entries(presets)) {
    const name = preset.title.toLowerCase()
    if (t === key || t === name || t === `show ${name}` || t === `${name} view`) return preset
  }

  const album = /summer|holiday|cornwall/.test(t) ? "summer" : /autumn|walk/.test(t) ? "autumn" : "family"
  if (/^(show )?(some )?(photo|photos|pictures|photo frame)\b/.test(t)) {
    return { ...presets.photos, primary: [{ id: "photos", module: "photos", album, interval: 10 }] }
  }
  if (/^(morning|good morning)$/.test(t)) return presets.morning
  if (/^(meals?|food|dinners?)$/.test(t)) return presets.meals
  if (/^(this )?week$/.test(t)) return presets.week
  if (/^next week$/.test(t)) {
    return {
      ...presets.week,
      title: "Next week",
      rationale: "Next week's plans, so nothing sneaks up on you.",
      primary: [{ id: "calendar", module: "calendar", range: "nextWeek", emphasis: "hero" }],
    }
  }
  return null
}
