"use client"

import { Button } from "@ui-sdk/react/button"
import { BookmarkIcon, PlugZapIcon, Undo2Icon } from "lucide-react"
import { presetLabels } from "@/lib/composition/presets"
import { composition, useComposition } from "@/lib/composition/store"
import { useNow } from "./modules/TextModules"

const timeFmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
})
const dayFmt = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
})

const sourceLabel = {
  agent: "Composed for you",
  webmcp: "Composed by a browser agent",
  person: "",
  idle: "",
} as const

export function TopBar({ webmcp }: { webmcp: boolean }) {
  const { current, source, history, saved } = useComposition()
  const now = useNow()
  const chips = [
    ...Object.entries(presetLabels).map(([key, label]) => ({ key, label })),
    ...Object.entries(saved).map(([key, c]) => ({ key, label: c.title })),
  ]

  return (
    <header className="topbar">
      <div className="topbar__titles">
        <div className="topbar__meta tabular">
          {dayFmt.format(now)} · {timeFmt.format(now)}
        </div>
        <h1 className="topbar__title">{current.title}</h1>
      </div>

      <p className="topbar__why">
        {sourceLabel[source] ? <b>{sourceLabel[source]}. </b> : null}
        {current.rationale}
      </p>

      <nav className="topbar__actions" aria-label="Views">
        {chips.map((c) => (
          <Button
            key={c.key}
            data-variant="ghost"
            aria-pressed={current.title === (composition.presets()[c.key]?.title ?? "")}
            onClick={() => composition.applyPreset(c.key, "person")}
          >
            {c.label}
          </Button>
        ))}
      </nav>

      <div className="topbar__actions">
        <span className="topbar__divider" />
        <Button
          data-variant="ghost"
          aria-label="Save this view"
          onClick={() => {
            const name = window.prompt("Save this view as…", current.title)
            if (name?.trim()) composition.save(name.trim())
          }}
        >
          <BookmarkIcon aria-hidden="true" />
        </Button>
        <Button data-variant="ghost" aria-label="Back" disabled={!history.length} onClick={() => composition.back()}>
          <Undo2Icon aria-hidden="true" />
        </Button>
        <span
          data-slot="badge"
          title={
            webmcp
              ? "WebMCP tools registered with this browser"
              : "This browser doesn't expose WebMCP (document.modelContext)"
          }
          style={{
            opacity: webmcp ? 1 : 0.5,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <PlugZapIcon aria-hidden="true" style={{ width: 13, height: 13 }} /> WebMCP
        </span>
      </div>
    </header>
  )
}
