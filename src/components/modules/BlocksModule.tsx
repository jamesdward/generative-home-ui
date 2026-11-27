"use client"

import { useState, type CSSProperties } from "react"
import katex from "katex"
import "katex/dist/katex.min.css"
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "@ui-sdk/react/accordion"
import { Avatar, AvatarFallback } from "@ui-sdk/react/avatar"
import { Button } from "@ui-sdk/react/button"
import { Checkbox, CheckboxIndicator } from "@ui-sdk/react/checkbox"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { DateInput } from "@ui-sdk/react/date-input"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Input } from "@ui-sdk/react/input"
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@ui-sdk/react/meter"
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@ui-sdk/react/number-input"
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from "@ui-sdk/react/progress"
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio"
import { Rating, RatingItem } from "@ui-sdk/react/rating"
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select"
import { Separator } from "@ui-sdk/react/separator"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "@ui-sdk/react/slider"
import { Switch, SwitchThumb } from "@ui-sdk/react/switch"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import { Textarea } from "@ui-sdk/react/textarea"
import { TimeInput } from "@ui-sdk/react/time-input"
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@ui-sdk/react/timeline"
import { Toggle } from "@ui-sdk/react/toggle"
import { CheckIcon, ChevronDownIcon, MinusIcon, PlusIcon, SparklesIcon, StarIcon } from "lucide-react"
import { PanelShell } from "../canvas/PanelShell"
import type { ModuleProps } from "./types"
import type { Block, BlockOf } from "@/lib/composition/blocks"
import { useBlockValue } from "@/lib/composition/block-state"
import { chartData, type Series } from "@/lib/household/charts"
import { useHousehold } from "@/lib/household/store"

/** Ask the assistant from inside a generated UI. The composer listens for this. */
export const ASK_EVENT = "home:ask"

export function BlocksModule({ panel, index }: ModuleProps<"blocks">) {
  return (
    <PanelShell index={index} emphasis={panel.emphasis} title={panel.title}>
      <div className="blocks">
        {panel.blocks.map((block, i) => (
          <BlockView
            key={i}
            block={block}
            stateKey={`${panel.id}:${i}:${"label" in block ? block.label : block.type}`}
          />
        ))}
      </div>
    </PanelShell>
  )
}

function BlockView({ block, stateKey }: { block: Block; stateKey: string }) {
  switch (block.type) {
    case "heading":
      return <h3 className="block-heading">{block.text}</h3>
    case "text":
      return (
        <div className="block-text">
          {block.text.split(/\n\s*\n/).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      )
    case "stat":
      return (
        <div className="block-stat">
          <span className="block-stat__label">{block.label}</span>
          <span className="block-stat__value">{block.value}</span>
          {block.hint ? <span className="block-stat__hint">{block.hint}</span> : null}
        </div>
      )
    case "table":
      return (
        <table className="block-table">
          <thead>
            <tr>
              {block.columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((r, i) => (
              <tr key={i}>
                {block.columns.map((_, j) => (
                  <td key={j}>{r[j] ?? ""}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )
    case "chart":
      return <ChartBlock block={block} />
    case "math":
      return <Tex tex={block.tex} display />
    case "steps":
      return <StepsBlock block={block} />
    case "timeline":
      return (
        <Timeline aria-label="Timeline">
          {block.items.map((it, i) => (
            <TimelineItem key={i}>
              <TimelineMarker />
              <TimelineConnector />
              <TimelineTitle>{it.title}</TimelineTitle>
              <TimelineTime>{it.time}</TimelineTime>
              {it.detail ? <TimelineDescription>{it.detail}</TimelineDescription> : null}
            </TimelineItem>
          ))}
        </Timeline>
      )
    case "meter":
      return (
        <Meter value={block.value} min={block.min} max={block.max}>
          <MeterLabel>{block.label}</MeterLabel>
          <MeterValue />
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      )
    case "progress":
      return (
        <Progress value={block.value} max={block.max}>
          <ProgressLabel>{block.label}</ProgressLabel>
          <ProgressValue />
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>
      )
    case "people":
      return <PeopleBlock members={block.members} />
    case "badges":
      return (
        <div className="block-row">
          {block.items.map((b) => (
            <span key={b} data-slot="badge">
              {b}
            </span>
          ))}
        </div>
      )
    case "accordion":
      return (
        <Accordion>
          {block.items.map((it, i) => (
            <AccordionItem key={i} value={String(i)}>
              <AccordionHeader>
                <AccordionTrigger>
                  {it.title}
                  <ChevronDownIcon aria-hidden="true" />
                </AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel>{it.body}</AccordionPanel>
            </AccordionItem>
          ))}
        </Accordion>
      )
    case "tabs":
      return (
        <Tabs defaultValue="0">
          <TabsList aria-label={block.label}>
            {block.items.map((it, i) => (
              <TabsTab key={i} value={String(i)}>
                {it.label}
              </TabsTab>
            ))}
          </TabsList>
          {block.items.map((it, i) => (
            <TabsPanel key={i} value={String(i)}>
              {it.body}
            </TabsPanel>
          ))}
        </Tabs>
      )
    case "collapsible":
      return (
        <Collapsible>
          <CollapsibleTrigger>
            {block.title}
            <ChevronDownIcon aria-hidden="true" />
          </CollapsibleTrigger>
          <CollapsiblePanel>{block.body}</CollapsiblePanel>
        </Collapsible>
      )
    case "separator":
      return <Separator />
    case "button":
      return (
        <div>
          <Button onClick={() => window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: block.prompt }))}>
            <SparklesIcon aria-hidden="true" />
            {block.label}
          </Button>
        </div>
      )
    default:
      return <ControlBlock block={block} stateKey={stateKey} />
  }
}

type ControlType =
  | "checkbox"
  | "switch"
  | "toggle"
  | "slider"
  | "number"
  | "rating"
  | "select"
  | "radio"
  | "segmented"
  | "input"
  | "textarea"
  | "date"
  | "time"

function ControlBlock({ block, stateKey }: { block: BlockOf<ControlType>; stateKey: string }) {
  switch (block.type) {
    case "checkbox":
      return <CheckboxControl block={block} stateKey={stateKey} />
    case "switch":
      return <SwitchControl block={block} stateKey={stateKey} />
    case "toggle":
      return <ToggleControl block={block} stateKey={stateKey} />
    case "slider":
      return <SliderControlBlock block={block} stateKey={stateKey} />
    case "number":
      return <NumberControl block={block} stateKey={stateKey} />
    case "rating":
      return <RatingControl block={block} stateKey={stateKey} />
    case "select":
      return <SelectControl block={block} stateKey={stateKey} />
    case "radio":
      return <RadioControl block={block} stateKey={stateKey} />
    case "segmented":
      return <SegmentedControlBlock block={block} stateKey={stateKey} />
    case "input":
      return <InputControl block={block} stateKey={stateKey} />
    case "textarea":
      return <TextareaControl block={block} stateKey={stateKey} />
    case "date":
      return <DateControl block={block} stateKey={stateKey} />
    case "time":
      return <TimeControl block={block} stateKey={stateKey} />
  }
}

type P<T extends ControlType> = { block: BlockOf<T>; stateKey: string }

function CheckboxControl({ block, stateKey }: P<"checkbox">) {
  const [v, set] = useBlockValue(stateKey, block.checked ?? false)
  return (
    <label data-slot="label">
      <Checkbox checked={v} onCheckedChange={(n) => set(n === true)}>
        <CheckboxIndicator>
          <CheckIcon aria-hidden="true" />
        </CheckboxIndicator>
      </Checkbox>
      {block.label}
    </label>
  )
}

function SwitchControl({ block, stateKey }: P<"switch">) {
  const [v, set] = useBlockValue(stateKey, block.checked ?? false)
  return (
    <label data-slot="label" className="block-between">
      {block.label}
      <Switch checked={v} onCheckedChange={(n) => set(n)}>
        <SwitchThumb />
      </Switch>
    </label>
  )
}

function ToggleControl({ block, stateKey }: P<"toggle">) {
  const [v, set] = useBlockValue(stateKey, block.pressed ?? false)
  return (
    <div>
      <Toggle pressed={v} onPressedChange={(n) => set(n)}>
        {block.label}
      </Toggle>
    </div>
  )
}

function SliderControlBlock({ block, stateKey }: P<"slider">) {
  const [v, set] = useBlockValue(stateKey, block.value ?? block.min)
  return (
    <Field>
      <FieldLabel>{block.label}</FieldLabel>
      <Slider
        value={v}
        min={block.min}
        max={block.max}
        step={block.step}
        onValueChange={(n) => set(Array.isArray(n) ? n[0] : (n as number))}
      >
        <SliderValue />
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb aria-label={block.label} />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </Field>
  )
}

function NumberControl({ block, stateKey }: P<"number">) {
  const [v, set] = useBlockValue<number | null>(stateKey, block.value ?? block.min ?? 0)
  return (
    <Field>
      <FieldLabel>{block.label}</FieldLabel>
      <NumberInput value={v} min={block.min} max={block.max} onValueChange={(n) => set(n)}>
        <NumberInputGroup>
          <NumberInputDecrement aria-label="Decrease">
            <MinusIcon aria-hidden="true" />
          </NumberInputDecrement>
          <NumberInputControl />
          <NumberInputIncrement aria-label="Increase">
            <PlusIcon aria-hidden="true" />
          </NumberInputIncrement>
        </NumberInputGroup>
      </NumberInput>
    </Field>
  )
}

function RatingControl({ block, stateKey }: P<"rating">) {
  const [v, set] = useBlockValue(stateKey, block.value ?? 0)
  return (
    <Field>
      <FieldLabel>{block.label}</FieldLabel>
      <Rating aria-label={block.label} max={block.max ?? 5} value={v} onValueChange={(n) => set(n ?? 0)}>
        <RatingItem>
          <StarIcon aria-hidden="true" />
        </RatingItem>
      </Rating>
    </Field>
  )
}

function SelectControl({ block, stateKey }: P<"select">) {
  const [v, set] = useBlockValue<string | null>(stateKey, block.value ?? null)
  return (
    <Field>
      <FieldLabel>{block.label}</FieldLabel>
      <Select
        items={block.options}
        value={v}
        placeholder="Choose…"
        onValueChange={(n) => set((n as string | null) ?? null)}
      >
        <SelectTrigger>
          <SelectValue />
          <ChevronDownIcon aria-hidden="true" />
        </SelectTrigger>
        <SelectContent>
          {block.options.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
              <SelectItemIndicator>
                <CheckIcon aria-hidden="true" />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}

function RadioControl({ block, stateKey }: P<"radio">) {
  const [v, set] = useBlockValue<string | null>(stateKey, block.value ?? null)
  return (
    <Field>
      <FieldLabel>{block.label}</FieldLabel>
      <RadioGroup value={v} onValueChange={(n) => set(n as string)}>
        {block.options.map((o) => (
          <label key={o} data-slot="label">
            <Radio value={o}>
              <RadioIndicator />
            </Radio>
            {o}
          </label>
        ))}
      </RadioGroup>
    </Field>
  )
}

function SegmentedControlBlock({ block, stateKey }: P<"segmented">) {
  const [v, set] = useBlockValue(stateKey, block.value ?? block.options[0])
  return (
    <Field>
      <FieldLabel>{block.label}</FieldLabel>
      <SegmentedControl value={v} onValueChange={(n) => set(n as string)}>
        <SegmentedControlIndicator />
        {block.options.map((o) => (
          <SegmentedControlItem key={o} value={o}>
            {o}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </Field>
  )
}

function InputControl({ block, stateKey }: P<"input">) {
  const [v, set] = useBlockValue(stateKey, "")
  return (
    <Field>
      <FieldLabel>{block.label}</FieldLabel>
      <Input value={v} placeholder={block.placeholder} onValueChange={(n) => set(n)} />
    </Field>
  )
}

function TextareaControl({ block, stateKey }: P<"textarea">) {
  const [v, set] = useBlockValue(stateKey, "")
  return (
    <Field>
      <FieldLabel>{block.label}</FieldLabel>
      <Textarea value={v} placeholder={block.placeholder} onValueChange={(n) => set(n)} />
    </Field>
  )
}

function DateControl({ block, stateKey }: P<"date">) {
  const [v, set] = useBlockValue<string | null>(stateKey, block.value ?? null)
  return (
    <Field>
      <FieldLabel>{block.label}</FieldLabel>
      <DateInput value={v} onValueChange={(n) => set(n as string | null)} />
    </Field>
  )
}

function TimeControl({ block, stateKey }: P<"time">) {
  const [v, set] = useBlockValue<string | null>(stateKey, block.value ?? null)
  return (
    <Field>
      <FieldLabel>{block.label}</FieldLabel>
      <TimeInput value={v} onValueChange={(n) => set(n as string | null)} />
    </Field>
  )
}

// ── Composite blocks ──

function Tex({ tex, display }: { tex: string; display?: boolean }) {
  // KaTeX escapes its input; `trust: false` blocks \href and friends.
  const html = katex.renderToString(tex, { displayMode: display, throwOnError: false, trust: false })
  return <div className="block-math" dangerouslySetInnerHTML={{ __html: html }} />
}

function StepsBlock({ block }: { block: BlockOf<"steps"> }) {
  const [shown, setShown] = useState(block.reveal ? 1 : block.items.length)
  const visible = block.items.slice(0, shown)
  return (
    <div className="block-steps">
      {block.title ? <h3 className="block-heading">{block.title}</h3> : null}
      <ol>
        {visible.map((s, i) => (
          <li key={i}>
            <span className="block-steps__n">{i + 1}</span>
            <div>
              <div className="block-steps__title">{s.title}</div>
              {s.detail ? <p className="block-steps__detail">{s.detail}</p> : null}
              {s.tex ? <Tex tex={s.tex} display /> : null}
            </div>
          </li>
        ))}
      </ol>
      {shown < block.items.length ? (
        <div className="block-row">
          <Button onClick={() => setShown((n) => n + 1)}>Show next step</Button>
          <span className="block-muted">
            {shown} of {block.items.length}
          </span>
        </div>
      ) : null}
    </div>
  )
}

function PeopleBlock({ members }: { members: string[] }) {
  const h = useHousehold()
  return (
    <div className="block-row">
      {members.map((id) => {
        const m = h.members.find((x) => x.id === id)
        if (!m) return null
        return (
          <span key={id} className="block-person">
            <Avatar style={{ "--tone": m.tone } as CSSProperties}>
              <AvatarFallback>{m.name[0]}</AvatarFallback>
            </Avatar>
            {m.name}
          </span>
        )
      })}
    </div>
  )
}

function ChartBlock({ block }: { block: BlockOf<"chart"> }) {
  const h = useHousehold()
  const computed = block.source ? chartData(h, block.source) : null
  const series: Series[] = computed?.series ?? block.data ?? []
  const legend = computed?.legend
  const max = Math.max(1, ...series.map((s) => s.value + (s.rest ?? 0)))

  if (!series.length) return <p className="block-muted">No data.</p>
  return (
    <figure className="block-chart">
      {block.title ? <figcaption className="block-heading">{block.title}</figcaption> : null}
      <div
        className="block-chart__rows"
        role="img"
        aria-label={series
          .map((s) => `${s.label}: ${s.value}${s.rest !== undefined ? ` of ${s.value + s.rest}` : ""}`)
          .join(", ")}
      >
        {series.map((s) => (
          <div className="block-chart__row" key={s.label}>
            <span className="block-chart__label">{s.label}</span>
            <span className="block-chart__track">
              <span className="block-chart__bar" style={{ width: `${(s.value / max) * 100}%` }} />
              {s.rest ? <span className="block-chart__rest" style={{ width: `${(s.rest / max) * 100}%` }} /> : null}
            </span>
            <span className="block-chart__value">
              {s.rest !== undefined ? `${s.value}/${s.value + s.rest}` : s.value}
            </span>
          </div>
        ))}
      </div>
      {legend ? (
        <div className="block-chart__legend">
          <span>
            <i className="swatch" /> {legend[0]}
          </span>
          <span>
            <i className="swatch swatch--rest" /> {legend[1]}
          </span>
        </div>
      ) : null}
    </figure>
  )
}
