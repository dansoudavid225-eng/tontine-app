"use client"

import { useState } from "react"
import { ajouterCoAdmin } from "@/lib/actions"

export default function AjouterCoAdminForm({
  groupeId,
}: {
  groupeId: string
}) {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    const formData = new FormData(e.currentTarget)
    try {
      await ajouterCoAdmin(groupeId, formData)
      setSuccess(true)
      ;(e.target as HTMLFormElement).reset()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-green-600">Co-admin ajouté !</p>}
      <input
        name="email"
        type="email"
        placeholder="Email du tontinier à ajouter"
        required
        className="flex-1 rounded border dark:bg-gray-800 dark:border-gray-700 p-2 text-sm"
      />
      <button
        type="submit"
        className="rounded bg-blue-600 px-3 py-2 text-white text-sm hover:bg-blue-700"
      >
        Ajouter
      </button>
    </form>
  )
}
