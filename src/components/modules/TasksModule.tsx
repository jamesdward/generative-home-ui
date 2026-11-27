"use client"

import { PanelShell } from "../canvas/PanelShell"
import { CheckRow } from "./CheckRow"
import type { ModuleProps } from "./types"
import { household, memberName, useHousehold } from "@/lib/household/store"
import { fmt, today } from "@/lib/household/dates"

export function TasksModule({ panel, index }: ModuleProps<"tasks">) {
  const h = useHousehold()
  const filter = panel.members?.length ? new Set(panel.members) : null
  const tasks = h.tasks
    .filter((t) => !filter || (t.assignee && filter.has(t.assignee)))
    .filter((t) => panel.showCompleted || !t.done || panel.emphasis !== "compact")
    .sort((a, b) => Number(a.done) - Number(b.done) || a.due.localeCompare(b.due))
  const open = tasks.filter((t) => !t.done).length

  return (
    <PanelShell index={index} emphasis={panel.emphasis} eyebrow={`Jobs · ${open} open`} title={panel.title ?? "To do"}>
      {tasks.length === 0 ? <p className="empty">Nothing to do. Enjoy it.</p> : null}
      <ul className="checklist">
        {tasks.map((t) => (
          <CheckRow
            key={t.id}
            label={t.title}
            checked={t.done}
            onChange={(done) => household.setTaskDone(t.id, done)}
            meta={
              <>
                <span
                  className="dot"
                  style={{ "--tone": h.members.find((m) => m.id === t.assignee)?.tone } as React.CSSProperties}
                />
                {memberName(h, t.assignee)} · {t.due < today() && !t.done ? "Overdue" : fmt.relative(t.due)}
              </>
            }
          />
        ))}
      </ul>
    </PanelShell>
  )
}
