"use client"

import { useState } from "react"
import { creerGroupe } from "@/lib/actions"

export default function NouveauGroupePage() {
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    try {
      await creerGroupe(formData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la création")
    }
  }

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold mb-6">Nouveau groupe</h1>
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-gray-900 rounded-lg shadow p-6 space-y-4"
      >
        {error && (
          <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
        )}
        <div>
          <label className="block text-sm font-medium">Nom du groupe</label>
          <input
            name="nom"
            type="text"
            required
            className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Type de tontine</label>
          <select
            name="type"
            required
            className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2"
          >
            <option value="tournante">Tournante</option>
            <option value="epargne">Épargne</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">
            Montant de cotisation (F CFA)
          </label>
          <input
            name="montant_cotisation"
            type="number"
            min="1"
            required
            className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Fréquence</label>
          <select
            name="frequence"
            required
            className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2"
          >
            <option value="hebdomadaire">Hebdomadaire</option>
            <option value="mensuelle">Mensuelle</option>
            <option value="autre">Autre</option>
          </select>
        </div>
        <button
          type="submit"
          className="w-full rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Créer le groupe
        </button>
      </form>
    </div>
  )
}
