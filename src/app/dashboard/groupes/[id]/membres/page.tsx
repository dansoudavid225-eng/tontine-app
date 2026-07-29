import { createClient } from "@/lib/supabase"
import { notFound } from "next/navigation"
import Link from "next/link"
import AjouterMembreForm from "./ajouter-membre-form"
import { MembresTable } from "./membres-client"
import ImporterCSVForm from "./importer-csv-form"
import type { Membre } from "@/lib/types"

export default async function MembresPage({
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
    .order("created_at", { ascending: true })

  const membres = (membresRaw ?? []) as Membre[]

  return (
    <div>
      <Link
        href={`/dashboard/groupes/${id}`}
        className="text-sm text-blue-600 hover:underline"
      >
        &larr; Retour au groupe
      </Link>
      <h1 className="text-2xl font-bold mt-1 mb-6">
        Membres — {groupe.nom}
      </h1>

      {!groupe.closed_at && (
        <>
          <AjouterMembreForm groupeId={id} type={groupe.type} />
          <ImporterCSVForm groupeId={id} />
        </>
      )}

      <MembresTable
        membres={membres}
        groupeId={id}
        groupeType={groupe.type}
        groupeClosed={!!groupe.closed_at}
      />
    </div>
  )
}
