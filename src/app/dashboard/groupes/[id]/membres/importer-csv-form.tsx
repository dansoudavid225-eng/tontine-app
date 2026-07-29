"use client"

import { useState } from "react"
import { importerMembresCSV } from "@/lib/actions"

export default function ImporterCSVForm({
  groupeId,
}: {
  groupeId: string
}) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    const formData = new FormData(e.currentTarget)
    try {
      await importerMembresCSV(groupeId, formData)
      setSuccess(true)
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur")
    }
  }

  return (
    <div className="mt-6">
      <button
        onClick={() => setOpen(!open)}
        className="text-sm text-blue-600 hover:underline"
      >
        {open ? "Fermer" : "Importer des membres depuis un CSV"}
      </button>
      {open && (
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6 mt-2">
          <h3 className="font-semibold mb-2">Import CSV</h3>
          <p className="text-sm text-gray-500 mb-4">
            Format : <code>nom,telephone,email,motdepasse</code> (une ligne par membre, sans en-tête)
          </p>
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && <p className="text-sm text-red-600">{error}</p>}
            {success && <p className="text-sm text-green-600">Membres importés !</p>}
            <div>
              <label className="block text-sm font-medium">Contenu CSV</label>
              <textarea
                name="csv"
                required
                rows={6}
                className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2 text-sm font-mono"
                placeholder={`Jean Dupont,0102030405,jean@email.com,pass1234\nMarie Diop,0102030406,marie@email.com,pass5678`}
              />
            </div>
            <div>
              <label className="block text-sm font-medium">
                Ordre de rotation de départ
              </label>
              <input
                name="ordre_start"
                type="number"
                defaultValue={1}
                className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2"
              />
            </div>
            <button
              type="submit"
              className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
            >
              Importer
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
