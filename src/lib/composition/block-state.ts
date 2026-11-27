"use client"

import { useCallback, useSyncExternalStore } from "react"

/**
 * Values people (or agents) set on block controls, persisted per panel so a
 * poll or a settings tool survives re-composition and reloads.
 */

const KEY = "home.blocks.v1"
let values: Record<string, unknown> | null = null
const listeners = new Set<() => void>()

function all() {
  if (!values) {
    try {
      values = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, unknown>
    } catch {
      values = {}
    }
  }
  return values
}

function write(key: string, value: unknown) {
  values = { ...all(), [key]: value }
  try {
    localStorage.setItem(KEY, JSON.stringify(values))
  } catch {}
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useBlockValue<T>(key: string, initial: T): [T, (next: T) => void] {
  const stored = useSyncExternalStore(
    subscribe,
    () => all()[key],
    () => undefined,
  )
  const set = useCallback((next: T) => write(key, next), [key])
  return [(stored as T | undefined) ?? initial, set]
}
