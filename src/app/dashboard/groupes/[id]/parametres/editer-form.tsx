"use client"

import { useState } from "react"
import { modifierGroupe } from "@/lib/actions"
import type { Groupe } from "@/lib/types"

export default function EditerGroupeForm({ groupe }: { groupe: Groupe }) {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    const formData = new FormData(e.currentTarget)
    try {
      await modifierGroupe(groupe.id, formData)
      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur")
    }
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6 mb-6">
      <h2 className="text-lg font-semibold mb-4">Modifier le groupe</h2>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        {error && <p className="text-sm text-red-600">{error}</p>}
        {success && <p className="text-sm text-green-600">Groupe modifié !</p>}
        <div>
          <label className="block text-sm font-medium">Nom</label>
          <input name="nom" type="text" required defaultValue={groupe.nom} className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium">Type</label>
          <select name="type" required defaultValue={groupe.type} className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2">
            <option value="tournante">Tournante</option>
            <option value="epargne">Épargne</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Montant cotisation</label>
          <input name="montant_cotisation" type="number" min="1" required defaultValue={groupe.montant_cotisation} className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium">Fréquence</label>
          <select name="frequence" required defaultValue={groupe.frequence} className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2">
            <option value="hebdomadaire">Hebdomadaire</option>
            <option value="mensuelle">Mensuelle</option>
            <option value="autre">Autre</option>
          </select>
        </div>
        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          Enregistrer
        </button>
      </form>
    </div>
  )
}
