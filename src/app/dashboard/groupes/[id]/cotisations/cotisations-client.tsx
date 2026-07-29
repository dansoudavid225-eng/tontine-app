"use client"

import { useState } from "react"
import { exportCSV, formatCurrency, formatDate } from "@/lib/utils"
import Pagination from "@/components/pagination"
import { MobileCard, MobileCardRow } from "@/components/mobile-card"
import { useToast } from "@/components/toast"
import type { Cotisation, Tour, Retrait, Membre } from "@/lib/types"

const PER_PAGE = 20

export function CotisationsTable({
  cotisations,
  membres,
}: {
  cotisations: Cotisation[]
  membres: Pick<Membre, "id" | "nom">[]
}) {
  const [page, setPage] = useState(1)
  const membresMap = new Map(membres.map((m) => [m.id, m.nom]))
  const total = cotisations.length
  const paginated = cotisations.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  function handleExport() {
    exportCSV(
      "cotisations",
      ["Membre", "Montant", "Date"],
      cotisations.map((c) => [
        membresMap.get(c.membre_id) ?? "Inconnu",
        Number(c.montant).toLocaleString(),
        formatDate(c.date),
      ])
    )
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow mb-6">
      <div className="flex items-center justify-between p-4 pb-2">
        <h2 className="text-lg font-semibold">Dernières cotisations</h2>
        {cotisations.length > 0 && (
          <button
            onClick={handleExport}
            className="text-sm text-blue-600 hover:underline"
          >
            Exporter CSV
          </button>
        )}
      </div>
      {paginated.length > 0 ? (
        <>
          <div className="table-desktop">
            <table className="w-full">
              <thead>
                <tr className="border-b dark:border-gray-800 text-left text-sm text-gray-500">
                  <th className="p-3">Membre</th>
                  <th className="p-3">Montant</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Enregistré le</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((c: Cotisation) => (
                  <tr key={c.id} className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="p-3">{membresMap.get(c.membre_id) ?? "Inconnu"}</td>
                    <td className="p-3 font-medium">{formatCurrency(c.montant)}</td>
                    <td className="p-3 text-gray-500">{formatDate(c.date)}</td>
                    <td className="p-3 text-gray-500">{formatDate(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mobile-cards space-y-3 p-3">
            {paginated.map((c: Cotisation) => (
              <MobileCard key={c.id}>
                <MobileCardRow label="Membre" value={membresMap.get(c.membre_id) ?? "Inconnu"} highlight />
                <MobileCardRow label="Montant" value={formatCurrency(c.montant)} />
                <MobileCardRow label="Date" value={formatDate(c.date)} />
                <MobileCardRow label="Enregistré" value={formatDate(c.created_at)} />
              </MobileCard>
            ))}
          </div>
          <Pagination page={page} total={total} perPage={PER_PAGE} onPageChange={setPage} />
        </>
      ) : (
        <p className="p-4 text-gray-500">Aucune cotisation enregistrée.</p>
      )}
    </div>
  )
}

export function ToursTable({
  tours,
  membres,
}: {
  tours: Tour[]
  membres: Pick<Membre, "id" | "nom">[]
}) {
  const membresMap = new Map(membres.map((m) => [m.id, m.nom]))
  if (tours.length === 0) return null

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow mb-6">
      <h2 className="text-lg font-semibold p-4 pb-2">Tours effectués</h2>
      <div className="table-desktop">
        <table className="w-full">
          <thead>
            <tr className="border-b dark:border-gray-800 text-left text-sm text-gray-500">
              <th className="p-3">Bénéficiaire</th>
              <th className="p-3">Montant</th>
              <th className="p-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {tours.map((t: Tour) => (
              <tr key={t.id} className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800">
                <td className="p-3">{membresMap.get(t.membre_id) ?? "Inconnu"}</td>
                <td className="p-3 font-medium">{formatCurrency(t.montant)}</td>
                <td className="p-3 text-gray-500">{formatDate(t.date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mobile-cards space-y-3 p-3">
        {tours.map((t: Tour) => (
          <MobileCard key={t.id}>
            <MobileCardRow label="Bénéficiaire" value={membresMap.get(t.membre_id) ?? "Inconnu"} highlight />
            <MobileCardRow label="Montant" value={formatCurrency(t.montant)} />
            <MobileCardRow label="Date" value={formatDate(t.date)} />
          </MobileCard>
        ))}
      </div>
    </div>
  )
}

export function RetraitsTable({
  retraits,
  membres,
}: {
  retraits: Retrait[]
  membres: Pick<Membre, "id" | "nom">[]
}) {
  const membresMap = new Map(membres.map((m) => [m.id, m.nom]))
  if (retraits.length === 0) return null

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow">
      <h2 className="text-lg font-semibold p-4 pb-2">Retraits</h2>
      <div className="table-desktop">
        <table className="w-full">
          <thead>
            <tr className="border-b dark:border-gray-800 text-left text-sm text-gray-500">
              <th className="p-3">Membre</th>
              <th className="p-3">Montant</th>
              <th className="p-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {retraits.map((r: Retrait) => (
              <tr key={r.id} className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800">
                <td className="p-3">{membresMap.get(r.membre_id) ?? "Inconnu"}</td>
                <td className="p-3 font-medium">{formatCurrency(r.montant)}</td>
                <td className="p-3 text-gray-500">{formatDate(r.date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mobile-cards space-y-3 p-3">
        {retraits.map((r: Retrait) => (
          <MobileCard key={r.id}>
            <MobileCardRow label="Membre" value={membresMap.get(r.membre_id) ?? "Inconnu"} highlight />
            <MobileCardRow label="Montant" value={formatCurrency(r.montant)} />
            <MobileCardRow label="Date" value={formatDate(r.date)} />
          </MobileCard>
        ))}
      </div>
    </div>
  )
}
