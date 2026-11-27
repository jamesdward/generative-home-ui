/**
 * Experiment 005: the React + shadcn runtime for improvised components, the
 * "without UI SDK" side of the comparison. Bundled to
 * public/improvise/runtime-react.js and loaded only inside the sandbox.
 *
 * The agent writes JSX that defines `function App()`. The app compiles it
 * with sucrase before it reaches the sandbox (string evaluation stays
 * blocked), then `mount(App)` renders it.
 *
 * Without UI SDK's bridge, agent operation needs a convention. Here that's
 * `useAgentActions(label, actions, state)`: the snapshot lists every
 * registered component, and act calls its actions by label.
 */
import * as React from "react"
import { createRoot } from "react-dom/client"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card"
import { Checkbox } from "./ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { Progress } from "./ui/progress"
import { RadioGroup, RadioGroupItem } from "./ui/radio-group"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "./ui/select"
import { Separator } from "./ui/separator"
import { Slider } from "./ui/slider"
import { Switch } from "./ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
import { Toggle } from "./ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip"
import { cn } from "./utils"

export const ui = {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  Separator,
  Slider,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
}

// ── Agent convention ──

type Actions = Record<string, (...args: unknown[]) => unknown>
interface Entry {
  label: string
  actions: React.RefObject<Actions>
  state: React.RefObject<unknown>
}
const registry = new Map<string, Entry>()

export function useAgentActions(label: string, actions: Actions, state?: unknown) {
  const actionsRef = React.useRef(actions)
  const stateRef = React.useRef(state)
  // Keep the latest actions and state for the bridge without re-registering.
  React.useLayoutEffect(() => {
    actionsRef.current = actions
    stateRef.current = state
  })
  React.useEffect(() => {
    registry.set(label, { label, actions: actionsRef, state: stateRef })
    return () => {
      registry.delete(label)
    }
  }, [label])
}

const settle = () => new Promise((r) => setTimeout(r, 50))

export const bridge = {
  snapshot() {
    return [...registry.values()].map((e) => ({
      label: e.label,
      actions: Object.keys(e.actions.current ?? {}),
      state: e.state.current,
    }))
  },
  async act({ steps }: { steps: { ref: string; action: string; args?: unknown[] }[] }) {
    const done: unknown[] = []
    for (const [i, step] of steps.entries()) {
      const entry =
        registry.get(step.ref) ?? [...registry.values()].find((e) => e.label.toLowerCase() === step.ref.toLowerCase())
      if (!entry) {
        return {
          ok: false,
          error: {
            step: i,
            message: `No component "${step.ref}". Labels: ${[...registry.keys()].join(", ") || "none"}.`,
          },
          steps: done,
        }
      }
      const fn = entry.actions.current?.[step.action]
      if (!fn) {
        return {
          ok: false,
          error: {
            step: i,
            message: `${entry.label} has no action "${step.action}". Actions: ${Object.keys(entry.actions.current ?? {}).join(", ")}.`,
          },
          steps: done,
        }
      }
      const result = await fn(...(step.args ?? []))
      await settle()
      done.push({ step: i, ref: entry.label, result, state: entry.state.current })
    }
    return { ok: true, steps: done }
  },
  async query() {
    return bridge.snapshot()
  },
}

export function mount(App: React.ComponentType, root: HTMLElement) {
  createRoot(root).render(
    <TooltipProvider>
      <App />
    </TooltipProvider>,
  )
}

export { React, cn }
