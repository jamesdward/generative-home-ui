"use client"

import { Button } from "@ui-sdk/react/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select"
import { CheckIcon, ChevronDownIcon, ListPlusIcon } from "lucide-react"
import { PanelShell } from "../canvas/PanelShell"
import type { ModuleProps } from "./types"
import { household, useHousehold } from "@/lib/household/store"
import { fmt, resolveRange } from "@/lib/household/dates"

const NONE = "none"

export function MealsModule({ panel, index }: ModuleProps<"meals">) {
  const h = useHousehold()
  const days = resolveRange(panel.range ?? "week")
  const items = [{ value: NONE, label: "Nothing planned" }, ...h.recipes.map((r) => ({ value: r.id, label: r.name }))]
  const planned = days.map((date) => ({
    date,
    recipe: h.recipes.find((r) => r.id === h.meals.find((m) => m.date === date)?.recipeId) ?? null,
    busy: h.events
      .filter((e) => e.date === date && e.start && e.start >= "16:00" && e.kind !== "school")
      .map((e) => e.title),
  }))

  const addIngredients = () => {
    for (const p of planned) if (p.recipe) household.addShopping(p.recipe.ingredients, `meal:${p.recipe.id}`)
  }

  return (
    <PanelShell
      index={index}
      emphasis={panel.emphasis}
      eyebrow={`Meals · ${planned.filter((p) => p.recipe).length} of ${planned.length} planned`}
      title={
        panel.title ??
        (panel.range === "today" ? "Tonight" : panel.range === "nextWeek" ? "Next week's dinners" : "Dinners")
      }
      tools={
        <Button onClick={addIngredients}>
          <ListPlusIcon aria-hidden="true" />
          Add ingredients to list
        </Button>
      }
    >
      {planned.map(({ date, recipe, busy }) => {
        const label = `${fmt.weekday(date)} dinner`
        return (
          <div className="meal" key={date}>
            <div className="meal__day">
              {fmt.relative(date)}
              <small>{fmt.dayMonth(date)}</small>
              {busy.length ? <span className="meal__busy">{busy[0]}</span> : null}
            </div>
            <div>
              <Select
                items={items}
                value={recipe?.id ?? NONE}
                onValueChange={(v) => household.setMeal(date, !v || v === NONE ? null : (v as string))}
              >
                <SelectLabel className="sr-only">{label}</SelectLabel>
                <SelectTrigger>
                  <SelectValue />
                  <ChevronDownIcon aria-hidden="true" />
                </SelectTrigger>
                <SelectContent>
                  {items.map((it) => (
                    <SelectItem key={it.value} value={it.value}>
                      {it.label}
                      <SelectItemIndicator>
                        <CheckIcon aria-hidden="true" />
                      </SelectItemIndicator>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {recipe && panel.showIngredients ? (
                <div className="meal__ingredients">
                  {recipe.minutes} min · {recipe.ingredients.join(", ")}
                </div>
              ) : null}
            </div>
          </div>
        )
      })}
    </PanelShell>
  )
}
