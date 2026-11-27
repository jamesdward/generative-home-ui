"use client"

import dynamic from "next/dynamic"

// The display is driven by the clock and local data, so render it in the
// browser only. There is nothing useful to server-render on a wall screen.
const HomeApp = dynamic(() => import("./HomeApp"), { ssr: false })

export function ClientOnly() {
  return <HomeApp />
}
