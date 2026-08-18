"use client"

import { useState } from "react"
import { ajouterMembre } from "@/lib/actions"
import type { TypeTontine } from "@/lib/types"

export default function AjouterMembreForm({
  groupeId,
  type,
}: {
  groupeId: string
  type: TypeTontine
}) {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    const formData = new FormData(e.currentTarget)
    try {
      await ajouterMembre(groupeId, formData)
      setSuccess(true)
      ;(e.target as HTMLFormElement).reset()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'ajout")
    }
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold mb-4">Ajouter un membre</h2>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        {error && (
          <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
        )}
        {success && (
          <p className="text-sm text-green-600 bg-green-50 p-2 rounded">
            Membre ajouté avec succès !
          </p>
        )}
        <div>
          <label className="block text-sm font-medium">Nom</label>
          <input
            name="nom"
            type="text"
            required
            className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Téléphone</label>
          <input
            name="telephone"
            type="tel"
            required
            className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Email (connexion)</label>
          <input
            name="email"
            type="email"
            required
            className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">
            Mot de passe (connexion)
          </label>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2"
          />
        </div>
        {type === "tournante" && (
          <div>
            <label className="block text-sm font-medium">
              Ordre de rotation
            </label>
            <input
              name="ordre_rotation"
              type="number"
              min="1"
              className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2"
              placeholder="(optionnel)"
            />
          </div>
        )}
        <button
          type="submit"
          className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
        >
          Ajouter
        </button>
      </form>
    </div>
  )
}
