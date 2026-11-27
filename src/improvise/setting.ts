"use client"

import type { ImproviseRuntime } from "./sandbox"

/**
 * Which runtime improvised components use (experiment 005). Set with
 * ?improviser=react|ui-sdk, remembered per browser. ?improvise=force makes the
 * agent improvise even when blocks would do (evaluation only).
 */
const KEY = "home.improviser"

export function improviseSettings(): { runtime: ImproviseRuntime; force: boolean; docs: boolean; cheatsheet: boolean } {
  const params = new URLSearchParams(window.location.search)
  const fromUrl = params.get("improviser")
  if (fromUrl === "react" || fromUrl === "ui-sdk") {
    try {
      localStorage.setItem(KEY, fromUrl)
    } catch {}
  }
  let runtime: ImproviseRuntime = "ui-sdk"
  try {
    runtime = localStorage.getItem(KEY) === "react" ? "react" : "ui-sdk"
  } catch {}
  // ?docs=1 gives the model UI SDK's docs while improvising (experiment 006).
  // ?cheatsheet=1 adds tested UI SDK behaviour patterns to the guide (experiment 007).
  return {
    runtime,
    force: params.get("improvise") === "force",
    docs: params.get("docs") === "1",
    cheatsheet: params.get("cheatsheet") === "1",
  }
}
