import { createClient } from "@/lib/supabase"
import { notFound } from "next/navigation"
import Link from "next/link"
import AjouterCotisationForm from "./ajouter-cotisation-form"
import AjouterTourForm from "./ajouter-tour-form"
import AjouterRetraitForm from "./ajouter-retrait-form"
import { CotisationsTable, ToursTable, RetraitsTable } from "./cotisations-client"
import type { Membre, Cotisation, Tour, Retrait } from "@/lib/types"

export default async function CotisationsPage({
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
    .order("nom")

  const { data: cotisationsRaw } = await supabase
    .from("cotisations")
    .select("*, membre_id")
    .eq("groupe_id", id)
    .order("date", { ascending: false })
    .limit(200)

  const { data: toursRaw } = await supabase
    .from("tours")
    .select("*, membre_id")
    .eq("groupe_id", id)
    .order("date", { ascending: false })
    .limit(200)

  const { data: retraitsRaw } = await supabase
    .from("retraits")
    .select("*, membre_id")
    .eq("groupe_id", id)
    .order("date", { ascending: false })
    .limit(200)

  const membres = (membresRaw ?? []) as Membre[]
  const cotisations = (cotisationsRaw ?? []) as Cotisation[]
  const tours = (toursRaw ?? []) as Tour[]
  const retraits = (retraitsRaw ?? []) as Retrait[]

  return (
    <div>
      <Link
        href={`/dashboard/groupes/${id}`}
        className="text-sm text-blue-600 hover:underline"
      >
        &larr; Retour au groupe
      </Link>
      <h1 className="text-2xl font-bold mt-1 mb-6">
        Cotisations — {groupe.nom}
      </h1>

      {!groupe.closed_at && membres.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <AjouterCotisationForm groupeId={id} membres={membres} />
          {groupe.type === "tournante" ? (
            <AjouterTourForm groupeId={id} membres={membres} />
          ) : (
            <AjouterRetraitForm groupeId={id} membres={membres} />
          )}
        </div>
      )}

      <CotisationsTable cotisations={cotisations} membres={membres} />
      <ToursTable tours={tours} membres={membres} />
      <RetraitsTable retraits={retraits} membres={membres} />
    </div>
  )
}
