/**
 * The runtime available to improvised (agent-written) components.
 *
 * Bundled to public/improvise/runtime.js by scripts/build-improvise.mjs and
 * loaded only inside the sandboxed iframe — never in the app itself.
 *
 * Exposes UI SDK's behaviours (core), the Web Components renderer and the
 * built-in ui-* elements, plus the agent bridge so the parent can operate
 * whatever the agent builds.
 */
import * as core from "@ui-sdk/core"
import { createParts, wrappedButton, wrappedChild } from "@ui-sdk/web"
import { createAgent } from "@ui-sdk/web/agent"

// Built-in elements (ui-button, ui-checkbox, …) the agent can use directly.
import "@ui-sdk/web/accordion"
import "@ui-sdk/web/avatar"
import "@ui-sdk/web/button"
import "@ui-sdk/web/checkbox"
import "@ui-sdk/web/collapsible"
import "@ui-sdk/web/dialog"
import "@ui-sdk/web/field"
import "@ui-sdk/web/input"
import "@ui-sdk/web/meter"
import "@ui-sdk/web/number-input"
import "@ui-sdk/web/popover"
import "@ui-sdk/web/progress"
import "@ui-sdk/web/radio"
import "@ui-sdk/web/rating"
import "@ui-sdk/web/segmented-control"
import "@ui-sdk/web/select"
import "@ui-sdk/web/separator"
import "@ui-sdk/web/slider"
import "@ui-sdk/web/switch"
import "@ui-sdk/web/tabs"
import "@ui-sdk/web/textarea"
import "@ui-sdk/web/timeline"
import "@ui-sdk/web/toggle"
import "@ui-sdk/web/tooltip"

export const web = { createParts, wrappedButton, wrappedChild }
export { core, createAgent }
