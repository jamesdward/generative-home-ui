export type MemberId = "sam" | "alex" | "iris" | "theo"

export interface Member {
  id: MemberId
  name: string
  role: "adult" | "child"
  /** CSS colour token used for dots and accents. */
  tone: string
}

export interface CalendarEvent {
  id: string
  title: string
  /** ISO date, yyyy-mm-dd */
  date: string
  /** 24h "HH:MM"; omitted for all-day events */
  start?: string
  end?: string
  members: MemberId[]
  location?: string
  kind: "school" | "activity" | "appointment" | "social" | "work" | "household"
}

export interface Recipe {
  id: string
  name: string
  minutes: number
  ingredients: string[]
}

export interface MealSlot {
  /** ISO date */
  date: string
  recipeId: string | null
}

export interface ShoppingItem {
  id: string
  name: string
  done: boolean
  /** Where it came from — "manual", "meal:<recipeId>", "agent" */
  source: string
}

export interface Task {
  id: string
  title: string
  assignee: MemberId | null
  due: string
  done: boolean
}

export interface Checklist {
  id: string
  title: string
  items: { id: string; label: string; done: boolean }[]
}

export interface Album {
  id: string
  name: string
  photos: { id: string; src: string; caption: string }[]
}

export interface Household {
  name: string
  location: string
  members: Member[]
  events: CalendarEvent[]
  recipes: Recipe[]
  meals: MealSlot[]
  shopping: ShoppingItem[]
  tasks: Task[]
  checklists: Record<string, Checklist>
  albums: Album[]
}
