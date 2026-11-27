"use client"

// The bridge must exist before UI SDK components mount.
import { agent, registerWebMcp, runAppTool, webMcpAvailable } from "@/lib/agent/bridge"
import { useEffect, useState } from "react"
import { Button } from "@ui-sdk/react/button"
import { XIcon } from "lucide-react"
import { Canvas } from "./canvas/Canvas"
import { Composer } from "./composer/Composer"
import { TopBar } from "./TopBar"
import { builtInPresets } from "@/lib/composition/presets"
import { composition, useComposition } from "@/lib/composition/store"
import { household } from "@/lib/household/store"
import { improviseHub } from "@/improvise/sandbox"

const IDLE_MS = Number(process.env.NEXT_PUBLIC_IDLE_MINUTES ?? 5) * 60_000

export default function HomeApp() {
  const { current } = useComposition()
  // Client-only component (see ClientOnly), so document is available here.
  const [webmcp] = useState(webMcpAvailable)
  const frame = current.template === "frame"

  // WebMCP: publish UI SDK's snapshot/act/query + the app's own tools.
  useEffect(() => {
    const cleanup = registerWebMcp()
    // Handy for poking at the bridge from devtools.
    Object.assign(window, { agent, composition, household, runAppTool, improviseHub })
    return cleanup
  }, [])

  // Kiosk boot: /?view=morning opens a preset; /?theme=day pins the palette.
  const [params] = useState(() => new URLSearchParams(window.location.search))
  useEffect(() => {
    const view = params.get("view")
    if (view) composition.applyPreset(view, "person")
  }, [params])

  // Theme: URL pin, then the composition's request, then the clock.
  useEffect(() => {
    const hour = new Date().getHours()
    const pinned = params.get("theme")
    const theme = pinned ?? current.theme ?? (frame || hour >= 19 || hour < 6 ? "evening" : "day")
    document.documentElement.dataset.theme = theme
  }, [current.theme, frame, params])

  // Escape leaves the photo frame.
  useEffect(() => {
    if (!frame) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !composition.back()) composition.applyPreset("week", "person")
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [frame])

  // Calm technology: drift to the photo frame when nobody's around,
  // and come straight back on the first touch.
  useEffect(() => {
    let timer = setTimeout(goIdle, IDLE_MS)
    function goIdle() {
      if (composition.get().current.template !== "frame") composition.apply(builtInPresets.photos, "idle")
    }
    function wake() {
      clearTimeout(timer)
      timer = setTimeout(goIdle, IDLE_MS)
    }
    window.addEventListener("pointerdown", wake)
    window.addEventListener("keydown", wake)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("pointerdown", wake)
      window.removeEventListener("keydown", wake)
    }
  }, [])

  return (
    // data-example opts the tree into UI SDK's example styles (src/styles/ui-sdk).
    <div className="root" data-example="">
      <div className="shell">
        {frame ? null : <TopBar webmcp={webmcp} />}
        <Canvas composition={current} />
        {frame ? (
          <Button
            className="frame-exit"
            onClick={() => {
              if (!composition.back()) composition.applyPreset("week", "person")
            }}
          >
            <XIcon aria-hidden="true" /> Back to home
          </Button>
        ) : null}
        <Composer hidden={frame} />
      </div>
    </div>
  )
}
