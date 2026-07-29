"use client"

import { useState, useEffect } from "react"
import { getPendingActions } from "@/lib/sync-manager"

export default function NetworkStatus() {
  const [pending, setPending] = useState(0)

  useEffect(() => {
    function update() {
      setPending(getPendingActions().length)
    }
    update()
    window.addEventListener("online", update)
    window.addEventListener("storage", update)
    return () => {
      window.removeEventListener("online", update)
      window.removeEventListener("storage", update)
    }
  }, [])

  if (pending === 0) return null

  return (
    <div className="text-xs text-yellow-600 dark:text-yellow-400 px-2 py-1">
      {pending} action{pending > 1 ? "s" : ""} en attente
    </div>
  )
}
