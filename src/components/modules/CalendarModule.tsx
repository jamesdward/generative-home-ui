"use client"

import { useMemo, useState } from "react"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { PanelShell } from "../canvas/PanelShell"
import type { ModuleProps } from "./types"
import { useHousehold } from "@/lib/household/store"
import { fmt, resolveRange, today, type DateRange } from "@/lib/household/dates"
import type { CalendarEvent, MemberId } from "@/lib/household/types"

const ranges: { value: DateRange; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "week", label: "This week" },
  { value: "nextWeek", label: "Next week" },
  { value: "weekend", label: "Weekend" },
]

const routineTitles = new Set(["School", "Nursery"])

export function CalendarModule({ panel, index }: ModuleProps<"calendar">) {
  const h = useHousehold()
  const [range, setRange] = useState<DateRange>(panel.range ?? "week")
  const [person, setPerson] = useState<string>("everyone")
  const emphasis = panel.emphasis ?? "standard"
  const compact = emphasis === "compact"
  const t = today()

  const people = [{ value: "everyone", label: "Everyone" }, ...h.members.map((m) => ({ value: m.id, label: m.name }))]
  const tone = (id: MemberId) => h.members.find((m) => m.id === id)?.tone

  const days = useMemo(() => {
    const base = panel.members?.length ? new Set(panel.members) : null
    const prio = new Set(panel.prioritise ?? [])
    const singleDay = range === "today" || range === "tomorrow"
    const match = (e: CalendarEvent) =>
      (!base || e.members.some((m) => base.has(m))) &&
      (person === "everyone" || e.members.includes(person as MemberId)) &&
      (!panel.kinds?.length || panel.kinds.includes(e.kind))

    return resolveRange(range).map((date) => {
      const all = h.events.filter((e) => e.date === date && match(e))
      // In multi-day views the daily school run is noise; fold it into the day header.
      const routine = singleDay ? [] : all.filter((e) => routineTitles.has(e.title))
      const events = all
        .filter((e) => singleDay || !routineTitles.has(e.title))
        .sort((a, b) => {
          const pa = a.members.some((m) => prio.has(m)) ? 0 : 1
          const pb = b.members.some((m) => prio.has(m)) ? 0 : 1
          return pa - pb || (a.start ?? "00:00").localeCompare(b.start ?? "00:00")
        })
      return { date, events, routine }
    })
  }, [h.events, range, person, panel.members, panel.prioritise, panel.kinds])

  const visible = compact ? days.filter((d) => d.events.length).slice(0, 4) : days
  const label = ranges.find((r) => r.value === range)?.label ?? "This week"

  return (
    <PanelShell
      index={index}
      emphasis={emphasis}
      eyebrow="Calendar"
      title={panel.title ?? label}
      tools={
        compact ? null : (
          <>
            <SegmentedControl aria-label="Calendar range" value={range} onValueChange={(v) => setRange(v as DateRange)}>
              <SegmentedControlIndicator />
              {ranges.map((r) => (
                <SegmentedControlItem key={r.value} value={r.value}>
                  {r.label}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
            {panel.members?.length === 1 ? null : (
              <Field>
                <FieldLabel>Show events for</FieldLabel>
                <Select items={people} value={person} onValueChange={(v) => setPerson((v as string) ?? "everyone")}>
                  <SelectTrigger>
                    <SelectValue />
                    <ChevronDownIcon aria-hidden="true" />
                  </SelectTrigger>
                  <SelectContent>
                    {people.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label}
                        <SelectItemIndicator>
                          <CheckIcon aria-hidden="true" />
                        </SelectItemIndicator>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          </>
        )
      }
    >
      <div className="days">
        {visible.length === 0 ? <p className="empty">A quiet stretch — nothing planned.</p> : null}
        {visible.map((day) => (
          <div className="day" key={day.date} data-today={day.date === t ? "" : undefined}>
            <div className="day__head">
              <span className="day__name">{fmt.relative(day.date)}</span>
              <span className="day__date">{fmt.dayMonth(day.date)}</span>
              {day.routine.length ? (
                <span className="day__routine">{[...new Set(day.routine.map((r) => r.title))].join(" · ")}</span>
              ) : null}
            </div>
            {day.events.length === 0 ? (
              <div className="event">
                <span />
                <span className="empty">Free</span>
              </div>
            ) : (
              (compact ? day.events.slice(0, 3) : day.events).map((e) => (
                <div className="event" key={e.id}>
                  <span className="event__time tabular">{e.start ?? "All day"}</span>
                  <span>
                    <span className="event__title">{e.title}</span>
                    {e.location && !compact ? <span className="event__where"> · {e.location}</span> : null}
                  </span>
                  <span
                    className="dots"
                    aria-label={e.members.map((m) => h.members.find((x) => x.id === m)?.name).join(", ") || "Household"}
                  >
                    {(e.members.length ? e.members : [null]).map((m, i) => (
                      <span
                        key={i}
                        className="dot"
                        style={m ? ({ "--tone": tone(m) } as React.CSSProperties) : undefined}
                      />
                    ))}
                  </span>
                </div>
              ))
            )}
          </div>
        ))}
      </div>
    </PanelShell>
  )
}
