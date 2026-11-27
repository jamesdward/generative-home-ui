import { z } from "zod"
import { compositionSchema } from "../composition/schema"

/**
 * App-level tools. Same names, descriptions and schemas are used by:
 *  - the in-app agent (declared on the server, executed in the browser)
 *  - WebMCP (registered with document.modelContext for browser agents)
 *
 * UI SDK's own tools (snapshot / act / query) sit alongside these: these
 * tools change *what is on screen*; UI SDK's tools operate *what's there*.
 */

export const appToolDefs = {
  composeLayout: {
    description:
      "Compose the home display. Replaces the whole screen with a new composition of modules. Use this whenever the request is about seeing, planning or focusing on something. Returns ok plus layout-engine notes, or errors to fix and retry.",
    inputSchema: compositionSchema,
  },
  applyPreset: {
    description:
      "Switch to a saved or built-in view by name (e.g. 'week', 'morning', 'meals', 'photos', or a household-saved name). Cheaper than composing.",
    inputSchema: z.object({ name: z.string() }),
  },
  savePreset: {
    description: "Save the current screen as a named view the household can return to.",
    inputSchema: z.object({ name: z.string().max(40) }),
  },
  goBack: {
    description: "Restore the previous screen.",
    inputSchema: z.object({}),
  },
  getHousehold: {
    description:
      "Read household context: members, upcoming events, meal plan, shopping list, tasks, saved views and what's on screen now. Photos are never included.",
    inputSchema: z.object({}),
  },
} as const

export type AppToolName = keyof typeof appToolDefs
export const appToolNames = Object.keys(appToolDefs) as AppToolName[]
