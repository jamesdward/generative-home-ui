"use client"

import { useSyncExternalStore } from "react"
import { seedHousehold } from "./seed"
import type { Checklist, Household, MemberId } from "./types"

/**
 * Local application data. A tiny external store persisted to localStorage —
 * the "local application data" integration from the MVP. Components read it
 * with `useHousehold`; humans and agents both change it through the UI.
 */

const KEY = "home.household.v1"

function load(): Household {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Household
  } catch {}
  return seedHousehold()
}

let state: Household | null = null
const listeners = new Set<() => void>()

function get(): Household {
  if (!state) state = load()
  return state
}

function set(next: Household) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  listeners.forEach((l) => l())
}

function update(fn: (h: Household) => Household) {
  set(fn(get()))
}

export const household = {
  get,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  reset() {
    set(seedHousehold())
  },

  setShoppingDone(id: string, done: boolean) {
    update((h) => ({ ...h, shopping: h.shopping.map((s) => (s.id === id ? { ...s, done } : s)) }))
  },
  addShopping(names: string[], source = "manual") {
    update((h) => {
      const existing = new Set(h.shopping.filter((s) => !s.done).map((s) => s.name.toLowerCase()))
      const fresh = names
        .map((n) => n.trim())
        .filter((n) => n && !existing.has(n.toLowerCase()))
        .map((name) => ({ id: uid("s"), name, done: false, source }))
      return { ...h, shopping: [...h.shopping, ...fresh] }
    })
  },
  clearDoneShopping() {
    update((h) => ({ ...h, shopping: h.shopping.filter((s) => !s.done) }))
  },

  setTaskDone(id: string, done: boolean) {
    update((h) => ({ ...h, tasks: h.tasks.map((t) => (t.id === id ? { ...t, done } : t)) }))
  },

  setMeal(date: string, recipeId: string | null) {
    update((h) => {
      const has = h.meals.some((m) => m.date === date)
      const meals = has
        ? h.meals.map((m) => (m.date === date ? { ...m, recipeId } : m))
        : [...h.meals, { date, recipeId }]
      return { ...h, meals }
    })
  },

  /** Agent-authored checklists (packing lists, routines). Idempotent per id. */
  ensureChecklist(id: string, title: string, labels: string[]) {
    const current = get().checklists[id]
    const sameShape =
      current &&
      current.title === title &&
      current.items.length === labels.length &&
      current.items.every((it, i) => it.label === labels[i])
    if (sameShape) return
    const prevDone = new Map(current?.items.map((it) => [it.label, it.done]))
    const list: Checklist = {
      id,
      title,
      items: labels.map((label, i) => ({ id: `${id}-${i}`, label, done: prevDone.get(label) ?? false })),
    }
    update((h) => ({ ...h, checklists: { ...h.checklists, [id]: list } }))
  },
  setChecklistItem(listId: string, itemId: string, done: boolean) {
    update((h) => {
      const list = h.checklists[listId]
      if (!list) return h
      return {
        ...h,
        checklists: {
          ...h.checklists,
          [listId]: { ...list, items: list.items.map((it) => (it.id === itemId ? { ...it, done } : it)) },
        },
      }
    })
  },
}

const serverSnapshot = seedHousehold()

export function useHousehold(): Household {
  return useSyncExternalStore(household.subscribe, household.get, () => serverSnapshot)
}

export function memberName(h: Household, id: MemberId | null) {
  return h.members.find((m) => m.id === id)?.name ?? "Anyone"
}

let counter = 0
function uid(prefix: string) {
  counter += 1
  return `${prefix}${Date.now().toString(36)}${counter}`
}
