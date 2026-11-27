import { describe, expect, it } from "vitest"
import { builtInPresets } from "../composition/presets"
import { localIntent } from "./local-intents"

describe("localIntent", () => {
  it("handles predictable requests without a model", () => {
    expect(localIntent("meals", builtInPresets)?.title).toBe(builtInPresets.meals.title)
    expect(localIntent("Good morning", builtInPresets)?.title).toBe("Morning")
    expect(localIntent("this week", builtInPresets)?.title).toBe("This week")
  })

  it("picks the photo album from the request", () => {
    const summer = localIntent("show photos from the summer holiday", builtInPresets)
    expect(summer?.template).toBe("frame")
    expect(summer?.primary[0]).toMatchObject({ module: "photos", album: "summer" })
    expect(localIntent("photos of our autumn walk", builtInPresets)?.primary[0]).toMatchObject({ album: "autumn" })
  })

  it("composes next week locally", () => {
    expect(localIntent("next week", builtInPresets)?.primary[0]).toMatchObject({
      module: "calendar",
      range: "nextWeek",
    })
  })

  it("matches saved views by name", () => {
    const saved = { ...builtInPresets, "sunday-planning": { ...builtInPresets.meals, title: "Sunday planning" } }
    expect(localIntent("Sunday planning", saved)?.title).toBe("Sunday planning")
  })

  it("leaves anything it isn't sure about to the agent", () => {
    expect(localIntent("We're going to Bristol tomorrow, show us what we need", builtInPresets)).toBeNull()
    expect(localIntent("are the meals planned for when grandma visits?", builtInPresets)).toBeNull()
  })
})
