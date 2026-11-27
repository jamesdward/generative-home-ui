"use client"

import { useId, type ReactNode } from "react"
import { Checkbox, CheckboxIndicator } from "@ui-sdk/react/checkbox"
import { CheckIcon } from "lucide-react"

/**
 * One tickable row. The whole row is the touch target; the checkbox's
 * accessible name is the item text, which is also how the agent addresses
 * it: act "Milk" setChecked true.
 */
export function CheckRow({
  label,
  checked,
  onChange,
  meta,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  meta?: ReactNode
}) {
  const metaId = useId()
  return (
    <li>
      <label className="check-row">
        <Checkbox
          // Named explicitly so row metadata doesn't leak into the label the agent uses.
          aria-label={label}
          aria-describedby={meta ? metaId : undefined}
          checked={checked}
          onCheckedChange={(next) => onChange(next === true)}
        >
          <CheckboxIndicator>
            <CheckIcon aria-hidden="true" />
          </CheckboxIndicator>
        </Checkbox>
        <span className="check-row__label">{label}</span>
        {meta ? (
          <span id={metaId} className="check-row__meta">
            {meta}
          </span>
        ) : null}
      </label>
    </li>
  )
}
