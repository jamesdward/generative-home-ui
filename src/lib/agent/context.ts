import { addDays, fmt, today } from "../household/dates"
import type { Household } from "../household/types"
import type { Composition } from "../composition/schema"

/**
 * What the model is allowed to know. Privacy by design (vision §8): this is
 * an explicit, minimal projection of household data. Photos are never sent;
 * album names are.
 */
export function householdContext(h: Household, current: Composition, presetNames: string[]) {
  const t = today()
  const horizon = addDays(t, 14)
  const recipeName = (id: string | null) => h.recipes.find((r) => r.id === id)?.name ?? null
  return {
    now: new Date().toISOString(),
    today: `${t} (${fmt.weekday(t)})`,
    home: h.location,
    members: h.members.map((m) => `${m.id}: ${m.name} (${m.role})`),
    events: h.events
      .filter((e) => e.date >= t && e.date <= horizon)
      .sort((a, b) => (a.date + (a.start ?? "")).localeCompare(b.date + (b.start ?? "")))
      .filter((e) => !(e.title === "School" || e.title === "Nursery"))
      .map(
        (e) =>
          `${e.date} ${e.start ?? "all day"} ${e.title} [${e.members.join(",") || "household"}]${e.location ? ` @ ${e.location}` : ""}`,
      ),
    routine: "Iris: school weekdays 08:45–15:15. Theo: nursery Mon, Wed, Thu 08:30–15:00.",
    meals: h.meals
      .filter((m) => m.date >= t)
      .slice(0, 10)
      .map((m) => `${m.date}: ${recipeName(m.recipeId) ?? "(not planned)"}`),
    recipeBook: h.recipes.map((r) => `${r.name} (${r.minutes} min)`),
    shopping: h.shopping.filter((s) => !s.done).map((s) => s.name),
    tasks: h.tasks.filter((x) => !x.done).map((x) => `${x.title} — ${x.assignee ?? "anyone"}, due ${x.due}`),
    albums: h.albums.map((a) => `${a.id}: ${a.name}`),
    savedViews: presetNames,
    onScreen: current,
  }
}

export type HouseholdContext = ReturnType<typeof householdContext>
