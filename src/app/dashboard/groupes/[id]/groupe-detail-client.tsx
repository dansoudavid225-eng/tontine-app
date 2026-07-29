"use client"

import { MobileCard, MobileCardRow } from "@/components/mobile-card"
import { formatCurrency } from "@/lib/utils"

interface MembreAvecSolde {
  id: string
  nom: string
  telephone: string
  ordre_rotation: number | null
  totalCotisations: number
  solde: number
}

export function MembresSoldeTable({
  membres,
  groupeType,
}: {
  membres: MembreAvecSolde[]
  groupeType: string
}) {
  const sorted = [...membres].sort(
    (a, b) => (a.ordre_rotation ?? 999) - (b.ordre_rotation ?? 999)
  )

  if (sorted.length === 0) return null

  return (
    <>
      <div className="table-desktop">
        <table className="w-full">
          <thead>
            <tr className="border-b dark:border-gray-800 text-left text-sm text-gray-500">
              <th className="p-3">Nom</th>
              <th className="p-3">Téléphone</th>
              {groupeType === "tournante" && <th className="p-3">Ordre</th>}
              <th className="p-3">Cotisations</th>
              <th className="p-3">Solde</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((m) => (
              <tr key={m.id} className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800">
                <td className="p-3 font-medium">{m.nom}</td>
                <td className="p-3 text-gray-500">{m.telephone}</td>
                {groupeType === "tournante" && (
                  <td className="p-3">{m.ordre_rotation ?? "-"}</td>
                )}
                <td className="p-3">{formatCurrency(m.totalCotisations)}</td>
                <td className="p-3 font-medium">{formatCurrency(m.solde)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mobile-cards space-y-3 p-3">
        {sorted.map((m) => (
          <MobileCard key={m.id}>
            <MobileCardRow label="Nom" value={m.nom} highlight />
            <MobileCardRow label="Téléphone" value={m.telephone} />
            {groupeType === "tournante" && (
              <MobileCardRow label="Ordre" value={m.ordre_rotation ?? "-"} />
            )}
            <MobileCardRow label="Cotisations" value={formatCurrency(m.totalCotisations)} />
            <MobileCardRow label="Solde" value={formatCurrency(m.solde)} highlight />
          </MobileCard>
        ))}
      </div>
    </>
  )
}
