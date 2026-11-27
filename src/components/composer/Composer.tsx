"use client"

import { useEffect, useRef, useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithToolCalls, type UIMessage } from "ai"
import { Button } from "@ui-sdk/react/button"
import { Input } from "@ui-sdk/react/input"
import { ArrowUpIcon, LoaderCircleIcon, MousePointerClickIcon, SparklesIcon, ZapIcon } from "lucide-react"
import { agent, isAppTool, runAppTool } from "@/lib/agent/bridge"
import { ASK_EVENT } from "../modules/BlocksModule"
import { improviseSettings } from "@/improvise/setting"
import { householdContext } from "@/lib/agent/context"
import { localIntent } from "@/lib/agent/local-intents"
import { composition } from "@/lib/composition/store"
import { household } from "@/lib/household/store"

type BridgeTool = "snapshot" | "act" | "query"

function context() {
  const c = composition.get()
  return householdContext(household.get(), c.current, Object.keys(composition.presets()))
}

/** Keep the conversation short: a wall display isn't a chat log. Cut at a user turn. */
function recent(messages: UIMessage[], max = 12) {
  if (messages.length <= max) return messages
  let start = messages.length - max
  while (start < messages.length && messages[start].role !== "user") start++
  return messages.slice(start)
}

export function Composer({ hidden }: { hidden?: boolean }) {
  const [input, setInput] = useState("")
  const [local, setLocal] = useState<string | null>(null)
  const turn = useRef(new AbortController())

  const { messages, sendMessage, addToolOutput, status, error, stop } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/compose",
      prepareSendMessagesRequest: ({ messages }) => {
        const improvise = improviseSettings()
        return {
          body: {
            messages: recent(messages),
            context: context(),
            improviser: improvise.runtime,
            forceImprovise: improvise.force,
            uiSdkDocs: improvise.docs,
            uiSdkCheatsheet: improvise.cheatsheet,
          },
        }
      },
    }),
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    // Per-request token usage (from the route's message metadata), for experiment 005.
    onFinish({ message }) {
      const usage = message.metadata as { inputTokens?: number; outputTokens?: number } | undefined
      if (usage) {
        const w = window as Window & { __homeUsage?: unknown[] }
        ;(w.__homeUsage ??= []).push(usage)
      }
    },
    async onToolCall({ toolCall }) {
      const name = toolCall.toolName
      // Server-executed tools (e.g. readUiSdkDocs) already have their output.
      if (name === "readUiSdkDocs") return
      let output: unknown
      try {
        if (isAppTool(name)) {
          output = await runAppTool(name, toolCall.input, "agent")
        } else if (name === "act") {
          output = await agent.act(toolCall.input as never, { signal: turn.current.signal })
        } else {
          output = await agent[name as BridgeTool](toolCall.input as never)
        }
      } catch (e) {
        output = { error: e instanceof Error ? e.message : String(e) }
      }
      addToolOutput({ tool: name as never, toolCallId: toolCall.toolCallId, output: output as never })
    },
  })

  // Expose the conversation to the evaluation scripts in evals/ (dev only).
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") Object.assign(window, { __homeMessages: messages })
  }, [messages])

  const busy = status === "submitted" || status === "streaming"
  const last = messages.at(-1)
  const lastAssistant = last?.role === "assistant" ? last : null
  const reply = lastAssistant?.parts
    .filter((p) => p.type === "text")
    .map((p) => p.text)
    .join("")
    .trim()

  const submit = (raw = input) => {
    const text = raw.trim()
    if (!text) return
    setInput("")
    // Fast path: predictable requests never reach a model.
    const hit = localIntent(text, composition.presets())
    if (hit) {
      composition.apply(hit, "person")
      setLocal(hit.title)
      return
    }
    setLocal(null)
    turn.current = new AbortController()
    sendMessage({ text })
  }

  // Buttons inside generated blocks ask the assistant on the person's behalf.
  const submitRef = useRef(submit)
  useEffect(() => {
    submitRef.current = submit
  })
  useEffect(() => {
    const onAsk = (e: Event) => submitRef.current((e as CustomEvent<string>).detail)
    window.addEventListener(ASK_EVENT, onAsk)
    return () => window.removeEventListener(ASK_EVENT, onAsk)
  }, [])

  return (
    <div className="composer" data-hidden={hidden ? "" : undefined}>
      <div className="composer__activity" aria-live="polite">
        {local ? (
          <span data-slot="badge">
            <ZapIcon aria-hidden="true" /> {local} · instant, no AI needed
          </span>
        ) : null}
        {!local && lastAssistant ? <ToolActivity message={lastAssistant} /> : null}
        {error ? (
          <span data-slot="badge" data-state="error">
            {friendlyError(error)}
          </span>
        ) : null}
      </div>
      {!local && reply ? <p className="composer__reply">{reply}</p> : null}
      <form
        className="composer__bar"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <Input
          aria-label="Ask Home"
          placeholder="What do you need? Try “Let's get food organised for next week”"
          value={input}
          onValueChange={(v) => setInput(v)}
          autoComplete="off"
          data-agent-hidden
        />
        {busy ? (
          <Button
            type="button"
            aria-label="Stop"
            onClick={() => {
              turn.current.abort()
              stop()
            }}
          >
            <LoaderCircleIcon aria-hidden="true" className="spin" />
          </Button>
        ) : (
          <Button type="submit" data-variant="solid" data-size="lg" aria-label="Send">
            <ArrowUpIcon aria-hidden="true" />
          </Button>
        )}
      </form>
    </div>
  )
}

function ToolActivity({ message }: { message: UIMessage }) {
  return (
    <>
      {message.parts.map((part, i) => {
        if (!part.type.startsWith("tool-")) return null
        const p = part as { type: string; state: string; input?: Record<string, unknown>; output?: unknown }
        const name = p.type.slice(5)
        const running = p.state !== "output-available" && p.state !== "output-error"
        const failed = p.state === "output-error" || (p.output as { ok?: boolean } | undefined)?.ok === false
        const Icon = ["act", "snapshot", "query", "improvisedAct", "improvisedSnapshot"].includes(name)
          ? MousePointerClickIcon
          : SparklesIcon
        return (
          <span key={i} data-slot="badge" data-state={failed ? "error" : undefined}>
            {running ? <LoaderCircleIcon aria-hidden="true" className="spin" /> : <Icon aria-hidden="true" />}
            {describe(name, p.input)}
            {failed ? " — retrying" : ""}
          </span>
        )
      })}
    </>
  )
}

function describe(name: string, input?: Record<string, unknown>) {
  switch (name) {
    case "composeLayout":
      return `Composed “${(input?.title as string) ?? "…"}”`
    case "applyPreset":
      return `Switched to ${(input?.name as string) ?? "…"}`
    case "savePreset":
      return `Saved “${(input?.name as string) ?? "…"}”`
    case "goBack":
      return "Went back"
    case "act": {
      const steps = (input?.steps as unknown[] | undefined)?.length ?? 0
      return `Used ${steps || ""} control${steps === 1 ? "" : "s"} via UI SDK`
    }
    case "improvisedSnapshot":
      return "Checked the improvised panel"
    case "improvisedAct":
      return "Used the improvised panel"
    case "readUiSdkDocs":
      return `Read UI SDK docs: ${(input?.section as string) ?? "…"}`
    case "snapshot":
      return "Read the screen"
    case "query":
      return "Looked something up"
    default:
      return name
  }
}

function friendlyError(error: Error) {
  try {
    const parsed = JSON.parse(error.message) as { error?: string }
    if (parsed.error) return parsed.error
  } catch {}
  return error.message || "Something went wrong."
}
