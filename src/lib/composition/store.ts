"use client"

import { useSyncExternalStore } from "react"
import { builtInPresets } from "./presets"
import type { Composition } from "./schema"
import { validateComposition } from "./validate"

/**
 * The live composition, its history (so any change can be undone, vision §7)
 * and the household's saved presets.
 */

type Source = "agent" | "person" | "idle" | "webmcp"

interface State {
  current: Composition
  source: Source
  history: Composition[]
  saved: Record<string, Composition>
}

const KEY = "home.composition.v1"

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as State
      return { ...s, history: [] }
    }
  } catch {}
  return { current: builtInPresets.week, source: "person", history: [], saved: {} }
}

let state: State | null = null
const listeners = new Set<() => void>()

function get(): State {
  if (!state) state = load()
  return state
}

function set(next: State) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify({ current: next.current, source: next.source, saved: next.saved }))
  } catch {}
  listeners.forEach((l) => l())
}

export const composition = {
  get,
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },

  /** Validate and apply. Returns what the agent needs to hear back. */
  apply(input: unknown, source: Source) {
    const result = validateComposition(input)
    if (!result.ok) return result
    const s = get()
    set({
      ...s,
      current: result.composition,
      source,
      history: [...s.history, s.current].slice(-20),
    })
    return result
  },

  back() {
    const s = get()
    const prev = s.history.at(-1)
    if (!prev) return false
    set({ ...s, current: prev, source: "person", history: s.history.slice(0, -1) })
    return true
  },

  save(name: string) {
    const s = get()
    const key = slug(name)
    const saved = { ...s.current, title: name }
    set({ ...s, current: saved, saved: { ...s.saved, [key]: saved } })
    return key
  },

  remove(key: string) {
    const s = get()
    const saved = { ...s.saved }
    delete saved[key]
    set({ ...s, saved })
  },

  presets(): Record<string, Composition> {
    return { ...builtInPresets, ...get().saved }
  },

  applyPreset(name: string, source: Source) {
    const all = composition.presets()
    const key = all[name] ? name : slug(name)
    const preset = all[key] ?? Object.values(all).find((p) => p.title.toLowerCase() === name.toLowerCase())
    if (!preset) return { ok: false as const, errors: [`No preset "${name}". Presets: ${Object.keys(all).join(", ")}`] }
    return composition.apply(preset, source)
  },
}

const fallback: State = { current: builtInPresets.week, source: "person", history: [], saved: {} }

export function useComposition(): State {
  return useSyncExternalStore(composition.subscribe, get, () => fallback)
}

function slug(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}
