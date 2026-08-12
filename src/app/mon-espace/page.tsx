import { createClient } from "@/lib/supabase"
import { redirect } from "next/navigation"
import type { Membre, Cotisation, Tour, Retrait } from "@/lib/types"

export default async function MonEspacePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const { data: profil } = await supabase
    .from("profils")
    .select("*")
    .eq("id", user.id)
    .single()

  const { data: membreRaw } = await supabase
    .from("membres")
    .select("*, groupes:groupe_id(*)")
    .eq("user_id", user.id)
    .is("suspended_at", null)
    .single()

  if (!membreRaw) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Mon espace</h1>
          <p className="text-gray-500">
            Vous n&apos;êtes membre d&apos;aucun groupe actif.
          </p>
          <a
            href="/login"
            className="inline-block mt-4 text-blue-600 hover:underline"
          >
            Retour
          </a>
        </div>
      </div>
    )
  }

  const membre = membreRaw as unknown as Membre & {
    groupes: { id: string; nom: string; type: string; montant_cotisation: number; frequence: string } | null
  }
  const groupe = membre.groupes

  if (!groupe) {
    // Le groupe n'a pas pu être chargé (supprimé, ou accès refusé par RLS).
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Mon espace</h1>
          <p className="text-gray-500">
            Impossible de charger les informations de votre groupe. Contactez
            votre tontinier.
          </p>
          <a
            href="/login"
            className="inline-block mt-4 text-blue-600 hover:underline"
          >
            Retour
          </a>
        </div>
      </div>
    )
  }

  const { data: cotisationsRaw } = await supabase
    .from("cotisations")
    .select("*")
    .eq("membre_id", membre.id)
    .order("date", { ascending: false })

  const { data: toursRaw } = await supabase
    .from("tours")
    .select("*")
    .eq("membre_id", membre.id)
    .order("date", { ascending: false })

  const { data: retraitsRaw } = await supabase
    .from("retraits")
    .select("*")
    .eq("membre_id", membre.id)
    .order("date", { ascending: false })

  const cotisations = (cotisationsRaw ?? []) as Cotisation[]
  const tours = (toursRaw ?? []) as Tour[]
  const retraits = (retraitsRaw ?? []) as Retrait[]

  const totalCotisations = cotisations.reduce(
    (sum: number, c: Cotisation) => sum + Number(c.montant), 0
  )
  const totalRetraits = retraits.reduce(
    (sum: number, r: Retrait) => sum + Number(r.montant), 0
  )
  const totalTours = tours.reduce(
    (sum: number, t: Tour) => sum + Number(t.montant), 0
  )

  const solde =
    groupe.type === "epargne"
      ? totalCotisations - totalRetraits
      : totalCotisations - totalTours

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">Mon espace</h1>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="text-sm text-red-600 hover:underline"
            >
              Déconnexion
            </button>
          </form>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-1">
            {profil?.nom ?? "Membre"}
          </h2>
          <p className="text-gray-500 text-sm">{user.email}</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Mon groupe</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Groupe</p>
              <p className="font-medium">{groupe.nom}</p>
            </div>
            <div>
              <p className="text-gray-500">Type</p>
              <p className="font-medium">
                {groupe.type === "tournante" ? "Tournante" : "Épargne"}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Cotisation</p>
              <p className="font-medium">
                {Number(groupe.montant_cotisation).toLocaleString()} F CFA /{" "}
                {groupe.frequence}
              </p>
            </div>
            {groupe.type === "tournante" && membre.ordre_rotation && (
              <div>
                <p className="text-gray-500">Mon ordre de rotation</p>
                <p className="font-medium">{membre.ordre_rotation}</p>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-500 text-sm">Total cotisations</p>
            <p className="text-3xl font-bold text-green-600">
              {totalCotisations.toLocaleString()} F CFA
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-500 text-sm">Mon solde</p>
            <p className="text-3xl font-bold text-blue-600">
              {solde.toLocaleString()} F CFA
            </p>
          </div>
        </div>

        {groupe.type === "tournante" && membre.ordre_rotation && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-800 font-medium">
              Votre tour est prévu en position n°{membre.ordre_rotation}
            </p>
          </div>
        )}

        {cotisations.length > 0 && (
          <div className="bg-white rounded-lg shadow">
            <h2 className="text-lg font-semibold p-4 pb-2">
              Historique des cotisations
            </h2>
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-gray-500">
                  <th className="p-3">Montant</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {cotisations.map((c: Cotisation) => (
                  <tr key={c.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">
                      {Number(c.montant).toLocaleString()} F CFA
                    </td>
                    <td className="p-3 text-gray-500">
                      {new Date(c.date).toLocaleDateString("fr-FR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {retraits.length > 0 && (
          <div className="bg-white rounded-lg shadow">
            <h2 className="text-lg font-semibold p-4 pb-2">
              Historique des retraits
            </h2>
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-gray-500">
                  <th className="p-3">Montant</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {retraits.map((r: Retrait) => (
                  <tr key={r.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">
                      {Number(r.montant).toLocaleString()} F CFA
                    </td>
                    <td className="p-3 text-gray-500">
                      {new Date(r.date).toLocaleDateString("fr-FR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
