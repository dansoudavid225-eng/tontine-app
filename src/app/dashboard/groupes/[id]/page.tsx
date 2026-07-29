import { createClient } from "@/lib/supabase"
import Link from "next/link"
import { notFound } from "next/navigation"
import GroupeActions from "./groupe-actions"
import { MembresSoldeTable } from "./groupe-detail-client"
import type { Membre, Cotisation, Tour, Retrait } from "@/lib/types"

export default async function GroupeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: groupe } = await supabase
    .from("groupes")
    .select("*")
    .eq("id", id)
    .single()

  if (!groupe) notFound()

  const { data: membresRaw } = await supabase
    .from("membres")
    .select("*")
    .eq("groupe_id", id)
    .is("suspended_at", null)
    .order("ordre_rotation", { ascending: true })

  const { data: cotisationsRaw } = await supabase
    .from("cotisations")
    .select("*, membre_id")
    .eq("groupe_id", id)

  const { data: toursRaw } = await supabase
    .from("tours")
    .select("*, membre_id")
    .eq("groupe_id", id)

  const { data: retraitsRaw } = await supabase
    .from("retraits")
    .select("*, membre_id")
    .eq("groupe_id", id)

  const membres = (membresRaw ?? []) as Membre[]
  const cotisations = (cotisationsRaw ?? []) as Cotisation[]
  const tours = (toursRaw ?? []) as Tour[]
  const retraits = (retraitsRaw ?? []) as Retrait[]

  const membresAvecSolde = membres.map((m: Membre) => {
    const totalCotisations = cotisations
      .filter((c: Cotisation) => c.membre_id === m.id)
      .reduce((sum: number, c: Cotisation) => sum + Number(c.montant), 0)

    const totalRetraits = retraits
      .filter((r: Retrait) => r.membre_id === m.id)
      .reduce((sum: number, r: Retrait) => sum + Number(r.montant), 0)

    const totalTours = tours
      .filter((t: Tour) => t.membre_id === m.id)
      .reduce((sum: number, t: Tour) => sum + Number(t.montant), 0)

    const solde =
      groupe.type === "epargne"
        ? totalCotisations - totalRetraits
        : totalCotisations - totalTours

    return { ...m, totalCotisations, solde }
  })

  const prochainTour =
    groupe.type === "tournante"
      ? membresAvecSolde.find((m) => {
          const aRecuTour = tours.find((t: Tour) => t.membre_id === m.id)
          return !aRecuTour
        })
      : null

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link
            href="/dashboard/groupes"
            className="text-sm text-blue-600 hover:underline"
          >
            &larr; Retour aux groupes
          </Link>
          <h1 className="text-2xl font-bold mt-1">{groupe.nom}</h1>
          <p className="text-gray-500 dark:text-gray-400">
            {groupe.type === "tournante" ? "Tontine tournante" : "Tontine épargne"}{" "}
            — {Number(groupe.montant_cotisation).toLocaleString()} F CFA /{" "}
            {groupe.frequence}
            {groupe.closed_at && (
              <span className="ml-2 text-red-600 font-medium">(Clôturé)</span>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          {!groupe.closed_at && (
            <GroupeActions groupeId={groupe.id} />
          )}
        </div>
      </div>

      {prochainTour && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
          <p className="text-yellow-800 dark:text-yellow-300 font-medium">
            Prochain tour :{" "}
            <span className="font-bold">{prochainTour.nom}</span>
          </p>
        </div>
      )}

      {!groupe.closed_at && (
        <div className="flex gap-3 mb-6 flex-wrap">
          <Link href={`/dashboard/groupes/${id}/membres`} className="rounded bg-green-600 px-4 py-2 text-white text-sm hover:bg-green-700">Membres</Link>
          <Link href={`/dashboard/groupes/${id}/cotisations`} className="rounded bg-blue-600 px-4 py-2 text-white text-sm hover:bg-blue-700">Cotisations</Link>
          <Link href={`/dashboard/groupes/${id}/chat`} className="rounded bg-purple-600 px-4 py-2 text-white text-sm hover:bg-purple-700">Chat</Link>
          <Link href={`/dashboard/groupes/${id}/dettes`} className="rounded bg-orange-600 px-4 py-2 text-white text-sm hover:bg-orange-700">Dettes</Link>
          <Link href={`/dashboard/groupes/${id}/stats`} className="rounded bg-teal-600 px-4 py-2 text-white text-sm hover:bg-teal-700">Stats</Link>
          <Link href={`/dashboard/groupes/${id}/parametres`} className="rounded bg-gray-600 px-4 py-2 text-white text-sm hover:bg-gray-700">Paramètres</Link>
          <Link href={`/dashboard/groupes/${id}/rapport`} className="rounded bg-rose-600 px-4 py-2 text-white text-sm hover:bg-rose-700">Rapport PDF</Link>
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow">
        <h2 className="text-lg font-semibold p-4 pb-2">
          Membres ({membresAvecSolde.length})
        </h2>
        {membresAvecSolde.length > 0 ? (
          <MembresSoldeTable
            membres={membresAvecSolde}
            groupeType={groupe.type}
          />
        ) : (
          <p className="p-4 text-gray-500">
            Aucun membre.{" "}
            <Link
              href={`/dashboard/groupes/${id}/membres`}
              className="text-blue-600 hover:underline"
            >
              Ajouter des membres
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}
