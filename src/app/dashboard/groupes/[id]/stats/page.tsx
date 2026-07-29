import { createClient } from "@/lib/supabase"
import { notFound } from "next/navigation"
import Link from "next/link"
import StatsClient from "./stats-client"
import type { Membre, Cotisation } from "@/lib/types"

export default async function StatsPage({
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

  const { data: cotisationsRaw } = await supabase
    .from("cotisations")
    .select("*, membre_id")
    .eq("groupe_id", id)
    .order("date", { ascending: true })

  const membres = (membresRaw ?? []) as Membre[]
  const cotisations = (cotisationsRaw ?? []) as Cotisation[]

  return (
    <div>
      <Link
        href={`/dashboard/groupes/${id}`}
        className="text-sm text-blue-600 hover:underline"
      >
        &larr; Retour au groupe
      </Link>
      <h1 className="text-2xl font-bold mt-1 mb-6">
        Statistiques — {groupe.nom}
      </h1>

      <StatsClient membres={membres} cotisations={cotisations} />
    </div>
  )
}
