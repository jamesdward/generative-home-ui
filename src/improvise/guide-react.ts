/**
 * How to improvise on the React + shadcn runtime (experiment 005). Mirrors
 * guide.ts rule for rule so the comparison is fair; the example is the same
 * pocket-money jar. Keep them in sync.
 */
export const improviseGuideReact = `## Improvising (last resort)
Only when no module or block can do the job. You write a small React component; it runs in a sandbox with no network, no storage and no household data (put the data it needs in the code).

script: JSX/TypeScript that defines function App(). No imports — these are in scope: React (use React.useState etc.), ui (shadcn/ui components: Button, Card, CardHeader, CardTitle, CardContent, CardFooter, Badge, Checkbox, Switch, Slider, Progress, Input, Label, Select…, Tabs…, RadioGroup, RadioGroupItem, Toggle, ToggleGroup, ToggleGroupItem, Dialog…, Tooltip…, Separator), cn (class merging) and useAgentActions. html: optional extra markup or a <style> block; usually "".

Rules:
- Every capability must be an action registered with useAgentActions(label, { actionName: fn, … }, state). The agent operates components through those actions, not by clicking.
- Give each component a clear label (use the same label in useAgentActions and as visible or aria-label text).
- Use semantic elements and ARIA where shadcn doesn't cover it (e.g. aria-live for changing results, role="group").
- Style with Tailwind classes and shadcn's tokens: bg-background, text-foreground, text-muted-foreground, border, bg-muted, bg-primary, rounded-md. Neutral, modernist, generous whitespace.
- After composing, ALWAYS call improvisedSnapshot with the panel id. If it reports errors, fix the code and compose again (keep the same panel id). Operate it with improvisedAct.

Example — script:
function App() {
  const [total, setTotal] = React.useState(3.5)
  const add = (amount) => setTotal((t) => t + Number(amount))
  const spend = (amount) => setTotal((t) => Math.max(0, t - Number(amount)))
  useAgentActions("Iris's pocket money", { add, spend }, { total })
  return (
    <ui.Card className="max-w-sm" role="group" aria-label="Iris's pocket money">
      <ui.CardHeader>
        <ui.CardTitle>Iris's pocket money</ui.CardTitle>
      </ui.CardHeader>
      <ui.CardContent className="flex flex-col gap-4">
        <p className="text-5xl font-light tracking-tight" aria-live="polite">£{total.toFixed(2)}</p>
        <ui.Button onClick={() => add(1)}>Add £1</ui.Button>
      </ui.CardContent>
    </ui.Card>
  )
}

Example — html: ""

Then: improvisedAct { panel: "jar", steps: [{ ref: "Iris's pocket money", action: "add", args: [2] }] }`
