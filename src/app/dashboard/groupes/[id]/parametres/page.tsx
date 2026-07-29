import { createClient } from "@/lib/supabase"
import { notFound } from "next/navigation"
import Link from "next/link"
import EditerGroupeForm from "./editer-form"
import CoAdminsList from "./co-admins-list"
import AjouterCoAdminForm from "./ajouter-co-admin-form"
import type { CoAdmin } from "@/lib/types"

export default async function ParametresPage({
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

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isOwner = user?.id === groupe.createur_id

  const { data: coAdminsRaw } = await supabase
    .from("co_admins")
    .select("*, profils(nom, email)")
    .eq("groupe_id", id)

  const coAdmins = (coAdminsRaw ?? []) as (CoAdmin & {
    profils: { nom: string; email: string }
  })[]

  const { data: activityRaw } = await supabase
    .from("activity_log")
    .select("*, profils(nom)")
    .eq("groupe_id", id)
    .order("created_at", { ascending: false })
    .limit(50)

  return (
    <div>
      <Link
        href={`/dashboard/groupes/${id}`}
        className="text-sm text-blue-600 hover:underline"
      >
        &larr; Retour au groupe
      </Link>
      <h1 className="text-2xl font-bold mt-1 mb-6">
        Paramètres — {groupe.nom}
      </h1>

      <EditerGroupeForm groupe={groupe} />

      {isOwner && (
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Co-administrateurs</h2>
          <AjouterCoAdminForm groupeId={id} />
          <CoAdminsList coAdmins={coAdmins} isOwner={isOwner} groupeId={id} />
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow">
        <h2 className="text-lg font-semibold p-4 pb-2">Journal d&apos;activité</h2>
        {activityRaw && activityRaw.length > 0 ? (
          <div className="divide-y dark:divide-gray-800">
            {activityRaw.map((entry: { id: string; created_at: string; action: string; profils?: { nom: string } }) => (
              <div key={entry.id} className="p-3 text-sm flex justify-between">
                <span>
                  <span className="font-medium">{entry.profils?.nom ?? "Inconnu"}</span>
                  {" — "}
                  {entry.action === "creer_groupe" && "a créé le groupe"}
                  {entry.action === "fermer_groupe" && "a clôturé le groupe"}
                  {entry.action === "ajouter_membre" && "a ajouté un membre"}
                  {entry.action === "cotisation" && "a enregistré une cotisation"}
                  {entry.action === "tour" && "a enregistré un tour"}
                  {entry.action === "retrait" && "a enregistré un retrait"}
                  {![
                    "creer_groupe", "fermer_groupe", "ajouter_membre",
                    "cotisation", "tour", "retrait",
                  ].includes(entry.action) && entry.action}
                </span>
                <span className="text-gray-400 text-xs">
                  {new Date(entry.created_at).toLocaleString("fr-FR")}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="p-4 text-gray-500">Aucune activité pour le moment.</p>
        )}
      </div>
    </div>
  )
}
