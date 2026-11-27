import type { ModuleName, PanelOf } from "@/lib/composition/schema"

export interface ModuleProps<M extends ModuleName> {
  panel: PanelOf<M>
  index: number
  /** True when rendered as the whole screen (frame template). */
  fullscreen?: boolean
}
