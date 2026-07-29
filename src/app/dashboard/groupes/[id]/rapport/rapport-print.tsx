"use client"

import { formatCurrency, formatDate } from "@/lib/utils"
import Link from "next/link"
import type { Groupe, Membre, Cotisation, Tour, Retrait, Dette } from "@/lib/types"

export default function RapportPrint({
  groupe,
  membres,
  cotisations,
  tours,
  retraits,
  dettesNonSoldées,
}: {
  groupe: Groupe
  membres: Membre[]
  cotisations: Cotisation[]
  tours: Tour[]
  retraits: Retrait[]
  dettesNonSoldées: Dette[]
}) {
  const totalCotisations = cotisations.reduce((s, c) => s + Number(c.montant), 0)
  const totalTours = tours.reduce((s, t) => s + Number(t.montant), 0)
  const totalRetraits = retraits.reduce((s, r) => s + Number(r.montant), 0)

  return (
    <div className="max-w-3xl mx-auto p-8 print:p-4">
      <div className="flex items-center justify-between mb-6 no-print">
        <Link href={`/dashboard/groupes/${groupe.id}`} className="text-sm text-blue-600 hover:underline">
          &larr; Retour
        </Link>
        <button
          onClick={() => window.print()}
          className="rounded bg-blue-600 px-4 py-2 text-white text-sm hover:bg-blue-700"
        >
          Télécharger PDF (Imprimer)
        </button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-8 print:shadow-none print:p-0">
        <h1 className="text-2xl font-bold text-center mb-1">{groupe.nom}</h1>
        <p className="text-center text-gray-500 mb-6">
          Rapport généré le {new Date().toLocaleDateString("fr-FR")}
        </p>

        <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
          <div><span className="text-gray-500">Type :</span> {groupe.type === "tournante" ? "Tournante" : "Épargne"}</div>
          <div><span className="text-gray-500">Cotisation :</span> {formatCurrency(groupe.montant_cotisation)}</div>
          <div><span className="text-gray-500">Fréquence :</span> {groupe.frequence}</div>
          <div><span className="text-gray-500">Membres :</span> {membres.length}</div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded p-3 text-center">
            <p className="text-xs text-gray-500">Total cotisations</p>
            <p className="text-lg font-bold">{formatCurrency(totalCotisations)}</p>
          </div>
          <div className="bg-green-50 dark:bg-green-900/20 rounded p-3 text-center">
            <p className="text-xs text-gray-500">Total tours</p>
            <p className="text-lg font-bold">{formatCurrency(totalTours)}</p>
          </div>
          <div className="bg-orange-50 dark:bg-orange-900/20 rounded p-3 text-center">
            <p className="text-xs text-gray-500">Total retraits</p>
            <p className="text-lg font-bold">{formatCurrency(totalRetraits)}</p>
          </div>
        </div>

        <h2 className="text-lg font-semibold mb-2">Membres et soldes</h2>
        <table className="w-full mb-6 text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="py-2 pr-2">Nom</th>
              <th className="py-2 pr-2">Téléphone</th>
              <th className="py-2 pr-2">Cotisations</th>
              <th className="py-2">Solde</th>
            </tr>
          </thead>
          <tbody>
            {membres.map((m) => {
              const totalCot = cotisations.filter((c) => c.membre_id === m.id).reduce((s, c) => s + Number(c.montant), 0)
              const totalRet = retraits.filter((r) => r.membre_id === m.id).reduce((s, r) => s + Number(r.montant), 0)
              const totalTour = tours.filter((t) => t.membre_id === m.id).reduce((s, t) => s + Number(t.montant), 0)
              const solde = groupe.type === "epargne" ? totalCot - totalRet : totalCot - totalTour
              return (
                <tr key={m.id} className="border-b">
                  <td className="py-2 pr-2 font-medium">{m.nom}</td>
                  <td className="py-2 pr-2 text-gray-500">{m.telephone}</td>
                  <td className="py-2 pr-2">{formatCurrency(totalCot)}</td>
                  <td className="py-2">{formatCurrency(solde)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {dettesNonSoldées.length > 0 && (
          <>
            <h2 className="text-lg font-semibold mb-2">Dettes en cours</h2>
            <p className="text-sm text-gray-500">{dettesNonSoldées.length} dette(s) non soldée(s)</p>
          </>
        )}
      </div>
    </div>
  )
}
