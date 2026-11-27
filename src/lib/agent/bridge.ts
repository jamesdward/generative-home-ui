"use client"

import { createAgent, registerTools, type AgentAction } from "@ui-sdk/react/agent"
import { z } from "zod"
import { composition } from "../composition/store"
import { household } from "../household/store"
import { householdContext } from "./context"
import { improviseHub } from "@/improvise/sandbox"
import { improviseSettings } from "@/improvise/setting"
import { appToolDefs, type AppToolName } from "./tool-defs"

/**
 * The UI SDK agent bridge plus the app's own tools, in the browser.
 *
 * Created once, before the canvas renders, so every UI SDK component joins
 * the bridge as it mounts.
 */

// Controls marked data-agent-confirm ask the person in the room; everything
// else the agent may do, because people can see it happen and undo it.
// TODO: replace window.confirm with an on-screen, touch-friendly prompt.
const allow = (step: AgentAction) => !step.confirm || window.confirm(`The assistant wants to: ${step.confirm}. Allow?`)

export const agent = createAgent({ allow })

type Source = "agent" | "webmcp"

export function runAppTool(name: AppToolName, input: unknown, source: Source): unknown {
  switch (name) {
    case "composeLayout": {
      const r = composition.apply(withImproviseRuntime(input), source)
      return r.ok ? { ok: true, notes: r.notes, title: r.composition.title } : r
    }
    case "applyPreset": {
      const r = composition.applyPreset((input as { name: string }).name, source)
      return r.ok ? { ok: true, title: r.composition.title } : r
    }
    case "savePreset": {
      const key = composition.save((input as { name: string }).name)
      return { ok: true, saved: key }
    }
    case "goBack":
      return { ok: composition.back() }
    case "getHousehold": {
      const c = composition.get()
      return householdContext(household.get(), c.current, Object.keys(composition.presets()))
    }
    case "improvisedSnapshot": {
      const { panel } = input as { panel: string }
      // Give a just-composed panel a moment to boot before reading it.
      return waitForImprovised(panel).then(async (status) =>
        status
          ? { ...status, components: await improviseHub.call(panel, "snapshot") }
          : improviseHub.call(panel, "snapshot"),
      )
    }
    case "improvisedAct": {
      const { panel, steps } = input as { panel: string; steps: unknown[] }
      return improviseHub.call(panel, "act", { steps })
    }
  }
}

/** Improvised panels run on the runtime chosen for this display (experiment 005). */
function withImproviseRuntime(input: unknown): unknown {
  const c = input as { primary?: { module?: string }[]; secondary?: { module?: string }[] }
  if (!c || typeof c !== "object") return input
  const { runtime } = improviseSettings()
  const stamp = (panels?: { module?: string }[]) =>
    panels?.map((p) => (p?.module === "improvised" ? { ...p, runtime } : p))
  return { ...c, primary: stamp(c.primary), secondary: stamp(c.secondary) }
}

async function waitForImprovised(panel: string, timeoutMs = 4000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    const s = improviseHub.status(panel)
    if (s && (s.ready || s.errors.length)) return s
    await new Promise((r) => setTimeout(r, 150))
  }
  return improviseHub.status(panel)
}

export function isAppTool(name: string): name is AppToolName {
  return name in appToolDefs
}

// ---------- WebMCP ----------

interface ModelContextTool {
  name: string
  description: string
  inputSchema: unknown
  annotations?: Record<string, boolean>
  execute: (input: unknown) => unknown
}
interface ModelContext {
  registerTool(tool: ModelContextTool, options?: { signal?: AbortSignal }): Promise<void>
}

export function webMcpAvailable(): boolean {
  const ctx = (document as Document & { modelContext?: ModelContext }).modelContext
  return typeof ctx?.registerTool === "function"
}

/**
 * Publish everything to a browser's built-in agent (Chrome's WebMCP flag,
 * ChatGPT desktop's site tools, etc.). Returns a cleanup function.
 */
export function registerWebMcp(): () => void {
  const unregisterUi = registerTools(agent, { allow })

  const ctx = (document as Document & { modelContext?: ModelContext }).modelContext
  const controller = new AbortController()
  if (ctx?.registerTool) {
    for (const [name, def] of Object.entries(appToolDefs)) {
      ctx
        .registerTool(
          {
            name,
            description: def.description,
            inputSchema: z.toJSONSchema(def.inputSchema),
            annotations: {
              readOnlyHint: name === "getHousehold",
              untrustedContentHint: name === "getHousehold",
            },
            execute: (input) => runAppTool(name as AppToolName, input, "webmcp"),
          },
          { signal: controller.signal },
        )
        .catch(() => {})
    }
  }

  return () => {
    controller.abort()
    unregisterUi()
  }
}
