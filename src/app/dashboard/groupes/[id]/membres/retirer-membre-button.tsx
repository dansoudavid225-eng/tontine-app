"use client"

import { retirerMembre } from "@/lib/actions"

export default function RetirerMembreButton({
  membreId,
  groupeId,
}: {
  membreId: string
  groupeId: string
}) {
  async function handleClick() {
    if (!confirm("Retirer ce membre du groupe ?")) return
    try {
      await retirerMembre(membreId, groupeId)
    } catch {
      alert("Erreur lors du retrait du membre")
    }
  }

  return (
    <button
      onClick={handleClick}
      className="text-sm text-red-600 hover:underline"
    >
      Retirer
    </button>
  )
}
