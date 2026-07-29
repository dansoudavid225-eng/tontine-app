"use client"

import { retirerCoAdmin } from "@/lib/actions"

export default function CoAdminsList({
  coAdmins,
  isOwner,
  groupeId,
}: {
  coAdmins: { id: string; profils: { nom: string; email: string } }[]
  isOwner: boolean
  groupeId: string
}) {
  if (coAdmins.length === 0) {
    return <p className="text-sm text-gray-500">Aucun co-administrateur</p>
  }

  return (
    <ul className="space-y-2">
      {coAdmins.map((ca) => (
        <li
          key={ca.id}
          className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded"
        >
          <div>
            <p className="text-sm font-medium">{ca.profils.nom}</p>
            <p className="text-xs text-gray-500">{ca.profils.email}</p>
          </div>
          {isOwner && (
            <button
              onClick={async () => {
                if (confirm("Retirer ce co-administrateur ?")) {
                  await retirerCoAdmin(ca.id, groupeId)
                }
              }}
              className="text-xs text-red-600 hover:underline"
            >
              Retirer
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
