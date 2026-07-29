import { createClient } from "@/lib/supabase"
import { notFound } from "next/navigation"
import Link from "next/link"
import type { Membre, Cotisation, Tour, Retrait, Dette } from "@/lib/types"
import RapportPrint from "./rapport-print"

export default async function RapportPage({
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
    .select("*")
    .eq("groupe_id", id)

  const { data: toursRaw } = await supabase
    .from("tours")
    .select("*")
    .eq("groupe_id", id)

  const { data: retraitsRaw } = await supabase
    .from("retraits")
    .select("*")
    .eq("groupe_id", id)

  const { data: dettesRaw } = await supabase
    .from("dettes")
    .select("*")
    .eq("groupe_id", id)

  const membres = (membresRaw ?? []) as Membre[]
  const cotisations = (cotisationsRaw ?? []) as Cotisation[]
  const tours = (toursRaw ?? []) as Tour[]
  const retraits = (retraitsRaw ?? []) as Retrait[]
  const dettesNonSoldées = ((dettesRaw ?? []) as Dette[]).filter((d) => !d.remboursee)

  return (
    <RapportPrint
      groupe={groupe}
      membres={membres}
      cotisations={cotisations}
      tours={tours}
      retraits={retraits}
      dettesNonSoldées={dettesNonSoldées}
    />
  )
}
