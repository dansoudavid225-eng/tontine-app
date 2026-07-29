"use client"

import { useState } from "react"
import { ajouterDette, rembourserDette, supprimerDette } from "@/lib/actions"
import { formatCurrency, formatDate } from "@/lib/utils"
import { MobileCard, MobileCardRow } from "@/components/mobile-card"
import type { Dette, Membre } from "@/lib/types"

export default function DettesClient({
  groupeId,
  membres,
  dettes: initialDettes,
  groupeClosed,
}: {
  groupeId: string
  membres: Membre[]
  dettes: Dette[]
  groupeClosed: boolean
}) {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const membresMap = new Map(membres.map((m) => [m.id, m.nom]))
  const dettesEnCours = initialDettes.filter((d) => !d.remboursee)
  const dettesSoldées = initialDettes.filter((d) => d.remboursee)

  async function handleAjouter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    const formData = new FormData(e.currentTarget)
    try {
      await ajouterDette(groupeId, formData)
      setSuccess(true)
      ;(e.target as HTMLFormElement).reset()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur")
    }
  }

  return (
    <div className="space-y-6">
      {!groupeClosed && (
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Ajouter une dette/avance</h2>
          <form onSubmit={handleAjouter} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {error && <p className="text-sm text-red-600 col-span-full">{error}</p>}
            {success && <p className="text-sm text-green-600 col-span-full">Dette ajoutée !</p>}
            <div>
              <label className="block text-sm font-medium">Débiteur</label>
              <select name="debiteur_id" required className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2">
                <option value="">Sélectionner...</option>
                {membres.map((m) => (
                  <option key={m.id} value={m.id}>{m.nom}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium">Créancier</label>
              <select name="crediteur_id" required className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2">
                <option value="">Sélectionner...</option>
                {membres.map((m) => (
                  <option key={m.id} value={m.id}>{m.nom}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium">Montant (F CFA)</label>
              <input name="montant" type="number" min="1" required className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium">Date d&apos;échéance (optionnelle)</label>
              <input name="date_due" type="date" className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium">Motif</label>
              <input name="motif" type="text" className="mt-1 w-full rounded border dark:bg-gray-800 dark:border-gray-700 p-2" placeholder="Optionnel" />
            </div>
            <button type="submit" className="md:col-span-2 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
              Ajouter la dette
            </button>
          </form>
        </div>
      )}

      <DetteSection
        title="Dettes en cours"
        dettes={dettesEnCours}
        membresMap={membresMap}
        onRembourser={async (id) => { await rembourserDette(id, groupeId) }}
        onSupprimer={async (id) => { await supprimerDette(id, groupeId) }}
        showActions={!groupeClosed}
      />

      {dettesSoldées.length > 0 && (
        <DetteSection
          title="Dettes soldées"
          dettes={dettesSoldées}
          membresMap={membresMap}
          showActions={false}
        />
      )}
    </div>
  )
}

function DetteSection({
  title,
  dettes,
  membresMap,
  onRembourser,
  onSupprimer,
  showActions,
}: {
  title: string
  dettes: Dette[]
  membresMap: Map<string, string>
  onRembourser?: (id: string) => Promise<void>
  onSupprimer?: (id: string) => Promise<void>
  showActions: boolean
}) {
  if (dettes.length === 0) return null

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow">
      <h2 className="text-lg font-semibold p-4 pb-2">{title} ({dettes.length})</h2>
      <div className="table-desktop">
        <table className="w-full">
          <thead>
            <tr className="border-b dark:border-gray-800 text-left text-sm text-gray-500">
              <th className="p-3">Débiteur</th>
              <th className="p-3">Créancier</th>
              <th className="p-3">Montant</th>
              <th className="p-3">Motif</th>
              <th className="p-3">Échéance</th>
              {showActions && <th className="p-3">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {dettes.map((d) => (
              <tr key={d.id} className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800">
                <td className="p-3 font-medium">{membresMap.get(d.debiteur_id) ?? "?"}</td>
                <td className="p-3">{membresMap.get(d.crediteur_id) ?? "?"}</td>
                <td className="p-3">{formatCurrency(d.montant)}</td>
                <td className="p-3 text-gray-500">{d.motif ?? "-"}</td>
                <td className="p-3 text-gray-500">{d.date_due ? formatDate(d.date_due) : "-"}</td>
                {showActions && (
                  <td className="p-3 flex gap-2">
                    {onRembourser && !d.remboursee && (
                      <button onClick={() => onRembourser(d.id)} className="text-xs text-green-600 hover:underline">
                        Marquer soldée
                      </button>
                    )}
                    {onSupprimer && (
                      <button onClick={() => { if (confirm("Supprimer ?")) onSupprimer(d.id) }} className="text-xs text-red-600 hover:underline">
                        Supprimer
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mobile-cards space-y-3 p-3">
        {dettes.map((d) => (
          <MobileCard key={d.id}>
            <MobileCardRow label="Débiteur" value={membresMap.get(d.debiteur_id) ?? "?"} highlight />
            <MobileCardRow label="Créancier" value={membresMap.get(d.crediteur_id) ?? "?"} />
            <MobileCardRow label="Montant" value={formatCurrency(d.montant)} />
            <MobileCardRow label="Motif" value={d.motif ?? "-"} />
            <MobileCardRow label="Échéance" value={d.date_due ? formatDate(d.date_due) : "-"} />
            {showActions && (
              <div className="flex gap-2 pt-1">
                {onRembourser && !d.remboursee && (
                  <button onClick={() => onRembourser(d.id)} className="text-xs text-green-600 hover:underline">
                    Marquer soldée
                  </button>
                )}
                {onSupprimer && (
                  <button onClick={() => { if (confirm("Supprimer ?")) onSupprimer(d.id) }} className="text-xs text-red-600 hover:underline">
                    Supprimer
                  </button>
                )}
              </div>
            )}
          </MobileCard>
        ))}
      </div>
    </div>
  )
}
