"use client"

import { useState } from "react"
import { Button } from "@ui-sdk/react/button"
import { Input } from "@ui-sdk/react/input"
import { PlusIcon } from "lucide-react"
import { PanelShell } from "../canvas/PanelShell"
import { CheckRow } from "./CheckRow"
import type { ModuleProps } from "./types"
import { household, useHousehold } from "@/lib/household/store"

export function ShoppingModule({ panel, index }: ModuleProps<"shopping">) {
  const h = useHousehold()
  const [draft, setDraft] = useState("")
  const emphasis = panel.emphasis ?? "standard"
  const items = panel.showCompleted === false ? h.shopping.filter((s) => !s.done) : h.shopping
  const open = h.shopping.filter((s) => !s.done).length
  const ticked = h.shopping.length - open
  const sorted = [...items].sort((a, b) => Number(a.done) - Number(b.done))

  const add = () => {
    const names = draft
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
    if (!names.length) return
    household.addShopping(names)
    setDraft("")
  }

  return (
    <PanelShell
      index={index}
      emphasis={emphasis}
      eyebrow={`Shopping · ${open} to get`}
      title={panel.title ?? "Shopping list"}
      tools={
        ticked ? (
          <Button
            data-variant="ghost"
            data-agent-confirm="Removes ticked items from the shopping list"
            onClick={() => household.clearDoneShopping()}
          >
            Clear ticked
          </Button>
        ) : null
      }
    >
      <ul className="checklist">
        {sorted.map((item) => (
          <CheckRow
            key={item.id}
            label={item.name}
            checked={item.done}
            onChange={(done) => household.setShoppingDone(item.id, done)}
            meta={
              item.source.startsWith("meal:") ? h.recipes.find((r) => `meal:${r.id}` === item.source)?.name : undefined
            }
          />
        ))}
      </ul>
      <form
        className="add-row"
        onSubmit={(e) => {
          e.preventDefault()
          add()
        }}
      >
        <Input
          aria-label="Add to shopping list"
          placeholder="Add something…"
          value={draft}
          onValueChange={(v) => setDraft(v)}
        />
        <Button type="submit" aria-label="Add item">
          <PlusIcon aria-hidden="true" />
        </Button>
      </form>
    </PanelShell>
  )
}
