import type { Composition } from "./schema"

/**
 * Hand-designed compositions. They need no model: tapping a chip applies one
 * instantly. They are also the baseline to compare agent-generated layouts
 * against (vision §14).
 */

export const builtInPresets: Record<string, Composition> = {
  week: {
    title: "This week",
    rationale: "The family week at a glance, with weather and what's on the list.",
    template: "split",
    primary: [{ id: "calendar", module: "calendar", range: "week", emphasis: "hero" }],
    secondary: [
      { id: "weather", module: "weather", days: 4, emphasis: "compact" },
      { id: "tasks", module: "tasks", emphasis: "compact" },
      { id: "shopping", module: "shopping", emphasis: "compact" },
    ],
  },
  morning: {
    title: "Morning",
    rationale: "Getting out of the door: today's plans, the weather and a routine to tick off.",
    template: "columns",
    primary: [
      { id: "clock", module: "clock", greeting: "Good morning", emphasis: "hero" },
      { id: "today", module: "calendar", range: "today", emphasis: "hero", title: "Today" },
      {
        id: "morning-routine",
        module: "checklist",
        title: "Ready for school",
        emphasis: "hero",
        items: ["Breakfast", "Teeth brushed", "Dressed", "Book bag", "Water bottle", "Coat & shoes"],
      },
    ],
  },
  meals: {
    title: "Food for the week",
    rationale: "Meal plan up front, the shopping list beside it, and busy evenings for context.",
    template: "split",
    primary: [{ id: "meals", module: "meals", range: "week", emphasis: "hero", showIngredients: true }],
    secondary: [
      { id: "shopping", module: "shopping" },
      {
        id: "evenings",
        module: "calendar",
        range: "week",
        kinds: ["activity", "social", "school"],
        emphasis: "compact",
        title: "Coming up",
      },
    ],
  },
  photos: {
    title: "Photo frame",
    rationale: "Nothing needs attention, so the screen is a picture frame.",
    template: "frame",
    primary: [{ id: "photos", module: "photos", album: "summer", interval: 10 }],
  },
}

export const presetLabels: Record<string, string> = {
  week: "Week",
  morning: "Morning",
  meals: "Meals",
  photos: "Photos",
}
