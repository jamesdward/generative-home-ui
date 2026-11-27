"use client"

import { useId, type CSSProperties, type ReactNode } from "react"

/**
 * Every module renders inside this shell. It owns spacing, radius, heading
 * hierarchy and the labelled region (which the UI SDK bridge uses as a
 * section name, e.g. "Today > Calendar range"), so modules can't drift from
 * the design system.
 */
export function PanelShell({
  title,
  eyebrow,
  emphasis = "standard",
  tools,
  index = 0,
  children,
  bodyClassName,
}: {
  title: string
  eyebrow?: string
  emphasis?: "hero" | "standard" | "compact"
  tools?: ReactNode
  index?: number
  children: ReactNode
  bodyClassName?: string
}) {
  const id = useId()
  return (
    <section className="panel" data-emphasis={emphasis} aria-labelledby={id} style={{ "--i": index } as CSSProperties}>
      <header className="panel__head">
        <div>
          {eyebrow ? <div className="panel__eyebrow">{eyebrow}</div> : null}
          <h2 id={id} className="panel__title">
            {title}
          </h2>
        </div>
        {tools ? <div className="panel__tools">{tools}</div> : null}
      </header>
      <div className={`panel__body ${bodyClassName ?? ""}`}>{children}</div>
    </section>
  )
}
