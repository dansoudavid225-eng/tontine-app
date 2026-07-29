"use client"

const PENDING_KEY = "tontine_pending_actions"

interface PendingAction {
  id: string
  type: string
  payload: Record<string, unknown>
  timestamp: number
}

export function getPendingActions(): PendingAction[] {
  if (typeof window === "undefined") return []
  try {
    return JSON.parse(localStorage.getItem(PENDING_KEY) || "[]")
  } catch {
    return []
  }
}

export function addPendingAction(type: string, payload: Record<string, unknown>) {
  const actions = getPendingActions()
  actions.push({
    id: crypto.randomUUID(),
    type,
    payload,
    timestamp: Date.now(),
  })
  localStorage.setItem(PENDING_KEY, JSON.stringify(actions))
}

export function clearPendingActions() {
  localStorage.removeItem(PENDING_KEY)
}

export function removePendingAction(id: string) {
  const actions = getPendingActions().filter((a) => a.id !== id)
  localStorage.setItem(PENDING_KEY, JSON.stringify(actions))
}
