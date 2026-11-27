"use client"

import { useEffect, useState } from "react"
import { PanelShell } from "../canvas/PanelShell"
import type { ModuleProps } from "./types"

export function ItineraryModule({ panel, index }: ModuleProps<"itinerary">) {
  return (
    <PanelShell index={index} emphasis={panel.emphasis} eyebrow="Itinerary" title={panel.title}>
      <ol className="timeline">
        {panel.stops.map((s, i) => (
          <li className="stop" key={i}>
            <span className="stop__time tabular">{s.time}</span>
            <span className="stop__rail" aria-hidden="true" />
            <div>
              <div className="stop__label">{s.label}</div>
              {s.detail ? <div className="stop__detail">{s.detail}</div> : <div className="stop__detail" />}
            </div>
          </li>
        ))}
      </ol>
    </PanelShell>
  )
}

export function NoteModule({ panel, index }: ModuleProps<"note">) {
  return (
    <PanelShell index={index} emphasis={panel.emphasis} eyebrow={panel.title ?? "Note"} title={panel.heading}>
      <p className="note__body">{panel.body}</p>
    </PanelShell>
  )
}

const timeFmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" })
const dateFmt = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" })

export function useNow(intervalMs = 15_000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

export function ClockModule({ panel, index }: ModuleProps<"clock">) {
  const now = useNow()
  return (
    <PanelShell
      index={index}
      emphasis={panel.emphasis}
      eyebrow={panel.title ?? "Now"}
      title={panel.greeting ?? "Hello"}
    >
      <div className="clock">
        <time className="clock__time tabular" dateTime={now.toISOString()}>
          {timeFmt.format(now)}
        </time>
        <div className="clock__date">{dateFmt.format(now)}</div>
      </div>
    </PanelShell>
  )
}
