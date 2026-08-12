import { createClient } from "@/lib/supabase"
import Link from "next/link"
import type { Groupe } from "@/lib/types"
import DashboardCharts from "./dashboard-charts"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: possedesRaw } = await supabase
    .from("groupes")
    .select("*")
    .eq("createur_id", user?.id)
    .is("closed_at", null)

  const { data: coAdminGroupeIdsRaw } = await supabase
    .from("co_admins")
    .select("groupe_id")
    .eq("user_id", user?.id)

  const coAdminIds = (coAdminGroupeIdsRaw ?? []).map((c) => c.groupe_id)

  const { data: coAdminGroupesRaw } =
    coAdminIds.length > 0
      ? await supabase.from("groupes").select("*").in("id", coAdminIds).is("closed_at", null)
      : { data: [] as Groupe[] }

  const groupes = [...(possedesRaw ?? []), ...(coAdminGroupesRaw ?? [])] as Groupe[]

  const groupeIds = groupes.map((g: Groupe) => g.id)

  let totalMembresCount = 0
  let totalCotisations = 0

  if (groupeIds.length > 0) {
    const { count } = await supabase
      .from("membres")
      .select("id", { count: "exact", head: true })
      .in("groupe_id", groupeIds)
      .is("suspended_at", null)
    totalMembresCount = count ?? 0

    const { data: cotisationsSum } = await supabase
      .from("cotisations")
      .select("montant")
      .in("groupe_id", groupeIds)
    totalCotisations = (cotisationsSum ?? []).reduce(
      (sum: number, c: { montant: number }) => sum + Number(c.montant),
      0
    )
  }

  const chartData = await getChartData(supabase, groupeIds)

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Tableau de bord</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
          <p className="text-gray-500 dark:text-gray-400 text-sm">Groupes actifs</p>
          <p className="text-3xl font-bold">{groupes.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
          <p className="text-gray-500 dark:text-gray-400 text-sm">Membres total</p>
          <p className="text-3xl font-bold">{totalMembresCount}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
          <p className="text-gray-500 dark:text-gray-400 text-sm">Cotisations total</p>
          <p className="text-3xl font-bold">{totalCotisations.toLocaleString()} F</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
          <p className="text-gray-500 dark:text-gray-400 text-sm">Bienvenue</p>
          <p className="text-lg font-medium truncate">{user?.email}</p>
        </div>
      </div>

      {groupes.length > 0 && (
        <DashboardCharts groupes={groupes} chartData={chartData} />
      )}

      {groupes.length > 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow">
          <h2 className="text-lg font-semibold p-6 pb-2">Groupes récents</h2>
          <div className="divide-y dark:divide-gray-800">
            {groupes.map((g: Groupe) => (
              <Link
                key={g.id}
                href={`/dashboard/groupes/${g.id}`}
                className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <div>
                  <p className="font-medium">{g.nom}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {g.type === "tournante" ? "Tournante" : "Épargne"} — {Number(g.montant_cotisation).toLocaleString()} F CFA / {g.frequence}
                  </p>
                </div>
                <span className="text-gray-400">&rarr;</span>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-8 text-center">
          <p className="text-gray-500 mb-4">Vous n&apos;avez pas encore de groupe</p>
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

async function getChartData(supabase: Awaited<ReturnType<typeof createClient>>, groupeIds: string[]) {
  if (groupeIds.length === 0) return []

  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

  const { data: cotisations } = await supabase
    .from("cotisations")
    .select("montant, date, groupe_id")
    .in("groupe_id", groupeIds)
    .gte("date", sixMonthsAgo.toISOString().split("T")[0])
    .order("date", { ascending: true })

  if (!cotisations) return []

  const monthlyMap: Record<string, number> = {}
  for (const c of cotisations) {
    const month = c.date.slice(0, 7)
    monthlyMap[month] = (monthlyMap[month] ?? 0) + Number(c.montant)
  }

  return Object.entries(monthlyMap).map(([month, total]) => ({
    mois: new Date(month + "-01").toLocaleDateString("fr-FR", {
      month: "short",
      year: "2-digit",
    }),
    total,
  }))
}

