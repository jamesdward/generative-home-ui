import { describe, expect, it } from "vitest"
import { sandboxDocument } from "./sandbox"

const origin = "http://localhost:3000"
const doc = (html: string, script: string) => sandboxDocument({ html, script, theme: "day" }, origin)

describe("sandboxDocument", () => {
  it("blocks the network and string evaluation", () => {
    const csp = doc("", "").match(/Content-Security-Policy" content="([^"]+)"/)?.[1] ?? ""
    expect(csp).toContain("default-src 'none'")
    expect(csp).toContain(`script-src ${origin}/improvise/ 'unsafe-inline'`)
    expect(csp).not.toContain("unsafe-eval")
    expect(csp).not.toMatch(/connect-src/)
  })

  it("can't be broken out of with a closing script tag in the agent's code", () => {
    const out = doc("<p>hi</p>", 'const s = "</script><script>alert(1)</script>"')
    // Only our own three script tags close; the agent's code is escaped.
    expect(out.match(/<\/script>/g)).toHaveLength(2)
    expect(out).toContain("<\\/script>")
  })

  it("escapes closing tags in the html payload too", () => {
    const out = doc("</script><img src=x onerror=alert(1)>", "")
    expect(out.match(/<\/script>/g)).toHaveLength(2)
  })

  it("loads only our runtime and stylesheet", () => {
    const out = doc("", "")
    expect(out).toContain(`${origin}/improvise/runtime.js`)
    expect(out).toContain(`${origin}/improvise/ui-sdk.css`)
    expect(out.match(/https?:\/\/[^"'\s)]+/g)?.every((u) => u.startsWith(origin))).toBe(true)
  })
})
