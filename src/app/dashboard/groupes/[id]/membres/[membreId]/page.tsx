import { createClient } from "@/lib/supabase"
import { notFound } from "next/navigation"
import Link from "next/link"
import MembreDetailClient from "./membre-detail-client"
import type { Membre, Cotisation, Tour, Retrait, Dette } from "@/lib/types"

export default async function MembreDetailPage({
  params,
}: {
  params: Promise<{ id: string; membreId: string }>
}) {
  const { id, membreId } = await params
  const supabase = await createClient()

  const { data: groupe } = await supabase
    .from("groupes")
    .select("*")
    .eq("id", id)
    .single()

  if (!groupe) notFound()

  const { data: membre } = await supabase
    .from("membres")
    .select("*")
    .eq("id", membreId)
    .eq("groupe_id", id)
    .single()

  if (!membre) notFound()

  const { data: cotisationsRaw } = await supabase
    .from("cotisations")
    .select("*")
    .eq("membre_id", membreId)
    .order("date", { ascending: false })

  const { data: toursRaw } = await supabase
    .from("tours")
    .select("*")
    .eq("membre_id", membreId)
    .order("date", { ascending: false })

  const { data: retraitsRaw } = await supabase
    .from("retraits")
    .select("*")
    .eq("membre_id", membreId)
    .order("date", { ascending: false })

  const { data: dettesDebiteur } = await supabase
    .from("dettes")
    .select("*")
    .eq("debiteur_id", membreId)
    .order("created_at", { ascending: false })

  const { data: dettesCrediteur } = await supabase
    .from("dettes")
    .select("*")
    .eq("crediteur_id", membreId)
    .order("created_at", { ascending: false })

  const cotisations = (cotisationsRaw ?? []) as Cotisation[]
  const tours = (toursRaw ?? []) as Tour[]
  const retraits = (retraitsRaw ?? []) as Retrait[]
  const dettesDu = (dettesDebiteur ?? []) as Dette[]
  const dettesDuA = (dettesCrediteur ?? []) as Dette[]

  const totalCot = cotisations.reduce((s, c) => s + Number(c.montant), 0)
  const totalRet = retraits.reduce((s, r) => s + Number(r.montant), 0)
  const totalTour = tours.reduce((s, t) => s + Number(t.montant), 0)
  const solde = groupe.type === "epargne" ? totalCot - totalRet : totalCot - totalTour

  return (
    <MembreDetailClient
      membre={membre as Membre}
      groupe={groupe}
      cotisations={cotisations}
      tours={tours}
      retraits={retraits}
      dettesDu={dettesDu}
      dettesDuA={dettesDuA}
      totalCot={totalCot}
      solde={solde}
    />
  )
}
