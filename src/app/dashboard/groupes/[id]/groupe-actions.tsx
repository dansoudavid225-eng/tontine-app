"use client"

import { fermerGroupe } from "@/lib/actions"
import { useState } from "react"

export default function GroupeActions({ groupeId }: { groupeId: string }) {
  const [confirming, setConfirming] = useState(false)

  async function handleFermer() {
    try {
      await fermerGroupe(groupeId)
    } catch {
      alert("Erreur lors de la fermeture du groupe")
    }
  }

  return (
    <>
      {confirming ? (
        <div className="flex gap-2">
          <button
            onClick={handleFermer}
            className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
          >
            Confirmer
          </button>
          <button
            onClick={() => setConfirming(false)}
            className="rounded bg-gray-200 px-4 py-2 hover:bg-gray-300"
          >
            Annuler
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          className="rounded bg-red-100 px-4 py-2 text-red-700 hover:bg-red-200"
        >
          Clôturer le groupe
        </button>
      )}
    </>
  )
}
