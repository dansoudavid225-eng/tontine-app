"use client"

import { useState } from "react"
import { enregistrerCotisation } from "@/lib/actions"
import type { Membre } from "@/lib/types"

export default function AjouterCotisationForm({
  groupeId,
  membres,
}: {
  groupeId: string
  membres: Pick<Membre, "id" | "nom">[]
}) {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    const formData = new FormData(e.currentTarget)
    try {
      await enregistrerCotisation(groupeId, formData)
      setSuccess(true)
      ;(e.target as HTMLFormElement).reset()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur")
    }
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
      <h3 className="font-semibold mb-4">Enregistrer une cotisation</h3>
      <form onSubmit={handleSubmit} className="space-y-3">
        {error && (
          <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
        )}
        {success && (
          <p className="text-sm text-green-600 bg-green-50 p-2 rounded">
            Cotisation enregistrée !
          </p>
        )}
        <div>
          <label className="block text-sm font-medium">Membre</label>
          <select name="membre_id" required className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2">
            <option value="">Sélectionner...</option>
            {membres.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nom}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Montant (F CFA)</label>
          <input
            name="montant"
            type="number"
            min="1"
            required
            className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Date</label>
          <input
            name="date"
            type="date"
            required
            defaultValue={new Date().toISOString().split("T")[0]}
            className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2"
          />
        </div>
        <button
          type="submit"
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Enregistrer
        </button>
      </form>
    </div>
  )
}
