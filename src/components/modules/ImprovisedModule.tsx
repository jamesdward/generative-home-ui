"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { PanelShell } from "../canvas/PanelShell"
import type { ModuleProps } from "./types"
import { improviseHub, sandboxDocument } from "@/improvise/sandbox"

/**
 * An agent-invented component, running in a sandboxed iframe. Clearly marked
 * as improvised: it hasn't been through the design system.
 */
export function ImprovisedModule({ panel, index }: ModuleProps<"improvised">) {
  const ref = useRef<HTMLIFrameElement>(null)
  const [error, setError] = useState<string | null>(null)

  const srcDoc = useMemo(() => {
    const theme = document.documentElement.dataset.theme === "evening" ? "evening" : "day"
    return sandboxDocument(
      { html: panel.html, script: panel.script, theme, runtime: panel.runtime },
      window.location.origin,
    )
  }, [panel.html, panel.script, panel.runtime])

  useEffect(() => {
    const win = ref.current?.contentWindow
    if (!win) return
    const unregister = improviseHub.register(panel.id, win)
    // Surface sandbox errors on screen as well as to the agent.
    const poll = setInterval(() => {
      const errors = improviseHub.status(panel.id)?.errors
      setError(errors?.length ? errors[errors.length - 1] : null)
    }, 500)
    return () => {
      clearInterval(poll)
      unregister()
    }
  }, [panel.id, srcDoc])

  return (
    <PanelShell
      index={index}
      emphasis={panel.emphasis}
      eyebrow={`Improvised · sandboxed${panel.runtime === "react" ? " · React" : ""}`}
      title={panel.title}
    >
      <div className="improvised">
        <iframe
          ref={ref}
          title={panel.title}
          sandbox="allow-scripts"
          srcDoc={srcDoc}
          className="improvised__frame"
          referrerPolicy="no-referrer"
        />
        {error ? (
          <p className="improvised__error" role="status">
            {error.split("\n")[0]}
          </p>
        ) : null}
      </div>
    </PanelShell>
  )
}
