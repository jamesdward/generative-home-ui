"use client"

import type { Composition } from "@/lib/composition/schema"
import { RenderPanel } from "./registry"

/** The layout engine's renderer: template → regions → registered modules. */
export function Canvas({ composition }: { composition: Composition }) {
  const { template, primary, secondary = [] } = composition

  if (template === "frame") {
    return (
      <div className="canvas frame" data-template="frame">
        <RenderPanel panel={primary[0]} index={0} fullscreen />
      </div>
    )
  }

  return (
    <main className="canvas" data-template={template} aria-label={composition.title}>
      <div className="region region--primary">
        {primary.map((p, i) => (
          <RenderPanel key={p.id} panel={p} index={i} />
        ))}
      </div>
      {secondary.length ? (
        <aside className="region region--secondary" aria-label="More">
          {secondary.map((p, i) => (
            <RenderPanel key={p.id} panel={p} index={primary.length + i} />
          ))}
        </aside>
      ) : null}
    </main>
  )
}
