"use client"

import { useState, useEffect } from "react"
import { modifierProfil } from "@/lib/actions"
import { createClient } from "@/lib/supabase-client"

export default function ProfilPage() {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [profil, setProfil] = useState<{ nom: string; email: string } | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        supabase
          .from("profils")
          .select("nom, email")
          .eq("id", user.id)
          .single()
          .then(({ data }) => {
            if (data) setProfil(data)
          })
      }
    })
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    const formData = new FormData(e.currentTarget)
    try {
      await modifierProfil(formData)
      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur")
    }
  }

  if (!profil) return <p className="text-gray-500">Chargement...</p>

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold mb-6">Mon profil</h1>
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-gray-900 rounded-lg shadow p-6 space-y-4"
      >
        {error && (
          <p className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 p-2 rounded">{error}</p>
        )}
        {success && (
          <p className="text-sm text-green-600 bg-green-50 dark:bg-green-900/20 p-2 rounded">
            Profil mis à jour !
          </p>
        )}
        <div>
          <label className="block text-sm font-medium">Nom</label>
          <input
            name="nom"
            type="text"
            required
            defaultValue={profil.nom}
            className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input
            name="email"
            type="email"
            required
            defaultValue={profil.email}
            className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">
            Nouveau mot de passe <span className="text-gray-400">(laisser vide pour ne pas changer)</span>
          </label>
          <input
            name="password"
            type="password"
            minLength={6}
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
