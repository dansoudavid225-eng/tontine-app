"use client"

import { useState } from "react"
import { login } from "@/lib/actions"

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    try {
      await login(formData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de connexion")
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-lg bg-white p-8 shadow"
      >
        <h1 className="text-2xl font-bold text-center text-gray-900">Connexion</h1>
        {error && (
          <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input
            name="email"
            type="email"
            required
            className="mt-1 w-full rounded border p-2 text-gray-900 bg-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Mot de passe</label>
          <input
            name="password"
            type="password"
            required
            className="mt-1 w-full rounded border p-2 text-gray-900 bg-white"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Se connecter
        </button>
        <p className="text-sm text-center text-gray-500">
          Pas encore de compte ?{" "}
          <a href="/register" className="text-blue-600 hover:underline">
            S&apos;inscrire
          </a>
        </p>
      </form>
    </div>
  )
}
