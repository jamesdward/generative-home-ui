"use client"

import { useEffect } from "react"
import { PanelShell } from "../canvas/PanelShell"
import { CheckRow } from "./CheckRow"
import type { ModuleProps } from "./types"
import { household, useHousehold } from "@/lib/household/store"

/** An agent-authored checklist. Ticks persist in the household store by panel id. */
export function ChecklistModule({ panel, index }: ModuleProps<"checklist">) {
  const h = useHousehold()
  const items = panel.items

  useEffect(() => {
    household.ensureChecklist(panel.id, panel.title, items)
  }, [panel.id, panel.title, items])

  const list = h.checklists[panel.id]
  const rows = list?.items ?? items.map((label, i) => ({ id: `${panel.id}-${i}`, label, done: false }))
  const done = rows.filter((r) => r.done).length
  const emphasis = panel.emphasis ?? "standard"

  return (
    <PanelShell index={index} emphasis={emphasis} eyebrow={`${done} of ${rows.length} done`} title={panel.title}>
      <div className="progress-line" aria-hidden="true">
        <span style={{ width: `${(done / Math.max(rows.length, 1)) * 100}%` }} />
      </div>
      <ul className="checklist" data-size={emphasis === "hero" ? "large" : undefined} style={{ marginTop: "0.6rem" }}>
        {rows.map((r) => (
          <CheckRow
            key={r.id}
            label={r.label}
            checked={r.done}
            onChange={(next) => household.setChecklistItem(panel.id, r.id, next)}
          />
        ))}
      </ul>
    </PanelShell>
  )
}
