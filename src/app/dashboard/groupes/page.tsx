import { createClient } from "@/lib/supabase"
import Link from "next/link"
import type { Groupe } from "@/lib/types"

export default async function GroupesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: possedesRaw } = await supabase
    .from("groupes")
    .select("*")
    .eq("createur_id", user?.id)
    .order("created_at", { ascending: false })

  const { data: coAdminGroupeIdsRaw } = await supabase
    .from("co_admins")
    .select("groupe_id")
    .eq("user_id", user?.id)

  const coAdminIds = (coAdminGroupeIdsRaw ?? []).map((c) => c.groupe_id)

  const { data: coAdminGroupesRaw } =
    coAdminIds.length > 0
      ? await supabase.from("groupes").select("*").in("id", coAdminIds)
      : { data: [] as Groupe[] }

  const possedes = (possedesRaw ?? []) as Groupe[]
  const coAdmines = (coAdminGroupesRaw ?? []) as Groupe[]
  const coAdmineIdsSet = new Set(coAdmines.map((g) => g.id))

  const groupes = [...possedes, ...coAdmines].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Mes Groupes</h1>
        <Link
          href="/dashboard/groupes/nouveau"
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Nouveau groupe
        </Link>
      </div>

      {groupes.length > 0 ? (
        <div className="space-y-4">
          {groupes.map((g: Groupe) => (
            <Link
              key={g.id}
              href={`/dashboard/groupes/${g.id}`}
              className="block bg-white dark:bg-gray-900 rounded-lg shadow p-4 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{g.nom}</h3>
                  <p className="text-sm text-gray-500">
                    {g.type === "tournante" ? "Tournante" : "Épargne"} —{" "}
                    {Number(g.montant_cotisation).toLocaleString()} F CFA / {g.frequence}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {coAdmineIdsSet.has(g.id) && (
                    <span className="px-2 py-1 rounded text-xs font-medium bg-purple-100 text-purple-700">
                      Co-admin
                    </span>
                  )}
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      g.closed_at
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {g.closed_at ? "Clôturé" : "Actif"}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-8 text-center">
          <p className="text-gray-500 mb-4">Aucun groupe pour le moment</p>
          <Link
            href="/dashboard/groupes/nouveau"
            className="inline-block rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Créer un groupe
          </Link>
        </div>
      )}
    </div>
  )
}
