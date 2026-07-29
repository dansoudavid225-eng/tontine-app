"use client"

import Link from "next/link"
import { MobileCard, MobileCardRow } from "@/components/mobile-card"
import RetirerMembreButton from "./retirer-membre-button"
import type { Membre } from "@/lib/types"

export function MembresTable({
  membres,
  groupeId,
  groupeType,
  groupeClosed,
}: {
  membres: Membre[]
  groupeId: string
  groupeType: string
  groupeClosed: boolean
}) {
  const sorted = [...membres].sort(
    (a: Membre, b: Membre) => (a.ordre_rotation ?? 999) - (b.ordre_rotation ?? 999)
  )

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow mt-6">
      <h2 className="text-lg font-semibold p-4 pb-2">
        Liste des membres ({membres.length})
      </h2>
      {sorted.length > 0 ? (
        <>
          <div className="table-desktop">
            <table className="w-full">
              <thead>
                <tr className="border-b dark:border-gray-800 text-left text-sm text-gray-500">
                  <th className="p-3">Nom</th>
                  <th className="p-3">Téléphone</th>
                  {groupeType === "tournante" && <th className="p-3">Ordre rotation</th>}
                  <th className="p-3">Statut</th>
                  {!groupeClosed && <th className="p-3">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {sorted.map((m: Membre) => (
                  <tr key={m.id} className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="p-3">
                      <Link href={`/dashboard/groupes/${groupeId}/membres/${m.id}`} className="font-medium text-blue-600 hover:underline">
                        {m.nom}
                      </Link>
                    </td>
                    <td className="p-3 text-gray-500">{m.telephone}</td>
                    {groupeType === "tournante" && (
                      <td className="p-3">{m.ordre_rotation ?? "-"}</td>
                    )}
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${m.suspended_at ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"}`}>
                        {m.suspended_at ? "Suspendu" : "Actif"}
                      </span>
                    </td>
                    {!groupeClosed && !m.suspended_at && (
                      <td className="p-3">
                        <RetirerMembreButton membreId={m.id} groupeId={groupeId} />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mobile-cards space-y-3 p-3">
            {sorted.map((m: Membre) => (
              <MobileCard key={m.id}>
                <MobileCardRow label="" value={
                  <Link href={`/dashboard/groupes/${groupeId}/membres/${m.id}`} className="text-blue-600 hover:underline font-semibold">{m.nom}</Link>
                } />
                <MobileCardRow label="Téléphone" value={m.telephone} />
                {groupeType === "tournante" && (
                  <MobileCardRow label="Ordre" value={m.ordre_rotation ?? "-"} />
                )}
                <div className="flex items-center justify-between pt-1">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${m.suspended_at ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"}`}>
                    {m.suspended_at ? "Suspendu" : "Actif"}
                  </span>
                  {!groupeClosed && !m.suspended_at && (
                    <RetirerMembreButton membreId={m.id} groupeId={groupeId} />
                  )}
                </div>
              </MobileCard>
            ))}
          </div>
        </>
      ) : (
        <p className="p-4 text-gray-500">Aucun membre pour le moment.</p>
      )}
    </div>
  )
}
