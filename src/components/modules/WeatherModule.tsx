"use client"

import {
  CloudDrizzleIcon,
  CloudIcon,
  CloudRainIcon,
  CloudSunIcon,
  SunIcon,
  WindIcon,
  type LucideIcon,
} from "lucide-react"
import { PanelShell } from "../canvas/PanelShell"
import type { ModuleProps } from "./types"
import { useHousehold } from "@/lib/household/store"
import { addDays, fmt, today } from "@/lib/household/dates"
import { forecast, type Condition } from "@/lib/household/weather"

const icons: Record<Condition, LucideIcon> = {
  sun: SunIcon,
  partly: CloudSunIcon,
  cloud: CloudIcon,
  showers: CloudDrizzleIcon,
  rain: CloudRainIcon,
  wind: WindIcon,
}

export function WeatherModule({ panel, index }: ModuleProps<"weather">) {
  const h = useHousehold()
  const location = panel.location ?? h.location
  const from = panel.from === "tomorrow" ? addDays(today(), 1) : today()
  const days = forecast(location, panel.days ?? 5, from)
  const [first, ...rest] = days
  const Icon = icons[first.condition]

  return (
    <PanelShell
      index={index}
      emphasis={panel.emphasis}
      eyebrow={`Weather · ${fmt.relative(first.date)}`}
      title={panel.title ?? location}
    >
      <div className="wx-now">
        <Icon aria-hidden="true" />
        <div>
          <div className="wx-now__temp tabular">{first.high}°</div>
          <div style={{ color: "var(--muted)" }}>
            {first.summary} · low {first.low}° · {first.rainChance}% rain
          </div>
        </div>
      </div>
      {rest.length ? (
        <div className="wx-days">
          {rest.map((d) => {
            const DayIcon = icons[d.condition]
            return (
              <div className="wx-day" key={d.date} title={d.summary}>
                <span>{fmt.shortWeekday(d.date)}</span>
                <DayIcon aria-label={d.summary} />
                <span className="tabular">
                  {d.high}° <span style={{ color: "var(--muted)" }}>{d.low}°</span>
                </span>
              </div>
            )
          })}
        </div>
      ) : null}
      <p className="panel__eyebrow" style={{ margin: "var(--space-3) 0 0" }}>
        Sample forecast
      </p>
    </PanelShell>
  )
}
