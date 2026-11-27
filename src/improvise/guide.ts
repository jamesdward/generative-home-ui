/**
 * How to improvise, for the model. The example is the money-jar used in the
 * experiment 004 sandbox test — keep them in sync if either changes.
 */
export const improviseGuide = `## Improvising (last resort)
Only when no module or block can do the job. You write a small UI SDK primitive and its markup; it runs in a sandbox with no network, no storage and no household data (put the data it needs in the code).

The script runs first, with globals: core (UI SDK behaviours: definePrimitive, createChange, createRovingFocus, createSelection, createTypeahead, createPopup…), web ({ createParts, wrappedButton, wrappedChild }), root. Then your html is inserted into root and your elements upgrade.

Rules:
- Every capability must be an api method listed in the primitive's agent key (agent: { actions: [...] }). The agent bridge operates components through those actions, not by pressing buttons inside them.
- Give each root an aria-label; that's how you (and people using screen readers) address it.
- Use slot "role" (not attrs) for ARIA roles. Show changing text from bind: subscribe to part.store and set el.textContent.
- Built-in elements are available too: ui-button, ui-checkbox, ui-switch, ui-slider, ui-select, ui-tabs, ui-toggle, ui-progress, ui-meter, ui-rating, ui-radio, ui-dialog, ui-popover… Plain <button>s get the house style; data-variant="solid" for the main action.
- Style with a <style> block in the html using UI SDK tokens: var(--ink), var(--muted), var(--line-faint), var(--tint), var(--space-1..8), var(--text-sm|md|lg), var(--radius-control). Neutral, modernist, generous whitespace.
- After composing, ALWAYS call improvisedSnapshot with the panel id. If it reports errors, fix the code and compose again (keep the same panel id). Operate it with improvisedAct.

Example — script:
const jar = core.definePrimitive({
  name: "money-jar",
  options: { defaultValue: "number" },
  state: (o) => ({ value: o.defaultValue ?? 0 }),
  api: (context) => {
    const change = core.createChange(context)
    const total = () => context.store.get().value
    return {
      add: (amount, event) => change("value", total() + Number(amount), { reason: "item-press", event }),
      spend: (amount, event) => change("value", Math.max(0, total() - Number(amount)), { reason: "item-press", event }),
    }
  },
  slots: (slot) => ({
    root: slot({ role: "group" }),
    total: slot({
      bind: (el, part) => {
        const show = () => (el.textContent = "£" + part.store.get().value.toFixed(2))
        show()
        return part.store.subscribe(show)
      },
    }),
    add: slot({
      props: { amount: "number" },
      attrs: () => ({ type: "button" }),
      press: ({ api, props }, event) => api.add(props.amount, event),
    }),
  }),
  agent: { actions: ["add", "spend"] },
})
web.createParts(jar, {
  root: "money-jar",
  total: "money-jar-total",
  add: { tag: "money-jar-add", target: web.wrappedButton, display: "contents" },
})

Example — html:
<style>
  money-jar { display: grid; gap: var(--space-3); }
  money-jar-total { font-size: 56px; font-weight: 300; letter-spacing: -0.03em; }
</style>
<money-jar default-value="3.5" aria-label="Iris's pocket money">
  <money-jar-total></money-jar-total>
  <money-jar-add amount="1"><button data-variant="solid">Add £1</button></money-jar-add>
</money-jar>

Then: improvisedAct { panel: "jar", steps: [{ ref: "Iris's pocket money", action: "add", args: [2] }] }`
