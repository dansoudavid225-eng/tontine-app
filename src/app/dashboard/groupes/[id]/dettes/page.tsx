import { createClient } from "@/lib/supabase"
import { notFound } from "next/navigation"
import Link from "next/link"
import DettesClient from "./dettes-client"
import type { Dette, Membre } from "@/lib/types"

export default async function DettesPage({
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

  const { data: dettesRaw } = await supabase
    .from("dettes")
    .select("*")
    .eq("groupe_id", id)
    .order("created_at", { ascending: false })

  const membres = (membresRaw ?? []) as Membre[]
  const dettes = (dettesRaw ?? []) as Dette[]

  return (
    <div>
      <Link
        href={`/dashboard/groupes/${id}`}
        className="text-sm text-blue-600 hover:underline"
      >
        &larr; Retour au groupe
      </Link>
      <h1 className="text-2xl font-bold mt-1 mb-6">
        Dettes et avances — {groupe.nom}
      </h1>

      <DettesClient
        groupeId={id}
        membres={membres}
        dettes={dettes}
        groupeClosed={!!groupe.closed_at}
      />
    </div>
  )
}
