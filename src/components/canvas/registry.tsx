"use client"

import type { ComponentType } from "react"
import type { ModuleName, Panel } from "@/lib/composition/schema"
import type { ModuleProps } from "../modules/types"
import { BlocksModule } from "../modules/BlocksModule"
import { CalendarModule } from "../modules/CalendarModule"
import { ChecklistModule } from "../modules/ChecklistModule"
import { ImprovisedModule } from "../modules/ImprovisedModule"
import { MealsModule } from "../modules/MealsModule"
import { PhotosModule } from "../modules/PhotosModule"
import { ShoppingModule } from "../modules/ShoppingModule"
import { TasksModule } from "../modules/TasksModule"
import { ClockModule, ItineraryModule, NoteModule } from "../modules/TextModules"
import { WeatherModule } from "../modules/WeatherModule"

/** Module name → React implementation. The only place the canvas learns about modules. */
export const registry: { [M in ModuleName]: ComponentType<ModuleProps<M>> } = {
  calendar: CalendarModule,
  weather: WeatherModule,
  shopping: ShoppingModule,
  meals: MealsModule,
  tasks: TasksModule,
  checklist: ChecklistModule,
  itinerary: ItineraryModule,
  note: NoteModule,
  photos: PhotosModule,
  blocks: BlocksModule,
  improvised: ImprovisedModule,
  clock: ClockModule,
}

export function RenderPanel({ panel, index, fullscreen }: { panel: Panel; index: number; fullscreen?: boolean }) {
  const Component = registry[panel.module] as ComponentType<ModuleProps<typeof panel.module>>
  // Re-mount when the agent changes a panel's configuration, so local UI
  // state (range, filter) starts from the new config. Same config = same key.
  return (
    <Component
      key={`${panel.id}:${JSON.stringify(panel)}`}
      panel={panel as never}
      index={index}
      fullscreen={fullscreen}
    />
  )
}
