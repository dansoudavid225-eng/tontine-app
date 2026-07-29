"use client"

import Link from "next/link"
import { formatCurrency, formatDate } from "@/lib/utils"
import { MobileCard, MobileCardRow } from "@/components/mobile-card"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts"
import type { Membre, Groupe, Cotisation, Tour, Retrait, Dette } from "@/lib/types"

const COLORS = ["#2563eb", "#16a34a", "#ca8a04"]

export default function MembreDetailClient({
  membre,
  groupe,
  cotisations,
  tours,
  retraits,
  dettesDu,
  dettesDuA,
  totalCot,
  solde,
}: {
  membre: Membre
  groupe: Groupe
  cotisations: Cotisation[]
  tours: Tour[]
  retraits: Retrait[]
  dettesDu: Dette[]
  dettesDuA: Dette[]
  totalCot: number
  solde: number
}) {
  const monthlyData = getMonthlyData(cotisations)

  const pieData = [
    { name: "Cotisations", value: totalCot },
    ...(groupe.type === "epargne"
      ? [{ name: "Retraits", value: retraits.reduce((s, r) => s + Number(r.montant), 0) }]
      : [{ name: "Tours reçus", value: tours.reduce((s, t) => s + Number(t.montant), 0) }]
    ),
  ]

  const totalDu = dettesDu.filter((d) => !d.remboursee).reduce((s, d) => s + Number(d.montant), 0)
  const totalDuA = dettesDuA.filter((d) => !d.remboursee).reduce((s, d) => s + Number(d.montant), 0)

  return (
    <div>
      <Link
        href={`/dashboard/groupes/${groupe.id}/membres`}
        className="text-sm text-blue-600 hover:underline"
      >
        &larr; Retour aux membres
      </Link>
      <h1 className="text-2xl font-bold mt-1 mb-6">{membre.nom}</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-4">
          <p className="text-xs text-gray-500">Téléphone</p>
          <p className="font-bold">{membre.telephone}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-4">
          <p className="text-xs text-gray-500">Total cotisations</p>
          <p className="font-bold text-green-600">{formatCurrency(totalCot)}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-4">
          <p className="text-xs text-gray-500">Solde</p>
          <p className="font-bold text-blue-600">{formatCurrency(solde)}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-4">
          <p className="text-xs text-gray-500">Dette nette</p>
          <p className="font-bold text-orange-600">{formatCurrency(totalDu - totalDuA)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
          <h3 className="font-semibold mb-4">Répartition</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name} (${formatCurrency(value)})`}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
          <h3 className="font-semibold mb-4">Évolution mensuelle</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyData}>
              <XAxis dataKey="mois" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" />
              <Tooltip />
              <Bar dataKey="montant" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {cotisations.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow">
            <h3 className="font-semibold p-4 pb-2">Cotisations ({cotisations.length})</h3>
            <div className="space-y-2 p-3 pt-0 max-h-64 overflow-y-auto">
              {cotisations.map((c) => (
                <div key={c.id} className="flex justify-between text-sm p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <span className="text-gray-500">{formatDate(c.date)}</span>
                  <span className="font-medium">{formatCurrency(c.montant)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {retraits.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow">
            <h3 className="font-semibold p-4 pb-2">Retraits ({retraits.length})</h3>
            <div className="space-y-2 p-3 pt-0 max-h-64 overflow-y-auto">
              {retraits.map((r) => (
                <div key={r.id} className="flex justify-between text-sm p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <span className="text-gray-500">{formatDate(r.date)}</span>
                  <span className="font-medium">{formatCurrency(r.montant)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tours.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow">
            <h3 className="font-semibold p-4 pb-2">Tours reçus ({tours.length})</h3>
            <div className="space-y-2 p-3 pt-0 max-h-64 overflow-y-auto">
              {tours.map((t) => (
                <div key={t.id} className="flex justify-between text-sm p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <span className="text-gray-500">{formatDate(t.date)}</span>
                  <span className="font-medium">{formatCurrency(t.montant)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {dettesDu.length + dettesDuA.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow mt-6">
          <h3 className="font-semibold p-4 pb-2">Dettes</h3>
          <div className="space-y-2 p-3 pt-0">
            {dettesDu.filter((d) => !d.remboursee).map((d) => (
              <div key={d.id} className="flex justify-between text-sm p-2 bg-red-50 dark:bg-red-900/20 rounded">
                <span>Doit {formatCurrency(d.montant)} {d.motif ? `(${d.motif})` : ""}</span>
                {d.date_due && <span className="text-gray-500">échéance {formatDate(d.date_due)}</span>}
              </div>
            ))}
            {dettesDuA.filter((d) => !d.remboursee).map((d) => (
              <div key={d.id} className="flex justify-between text-sm p-2 bg-green-50 dark:bg-green-900/20 rounded">
                <span>À recevoir {formatCurrency(d.montant)} {d.motif ? `(${d.motif})` : ""}</span>
                {d.date_due && <span className="text-gray-500">échéance {formatDate(d.date_due)}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function getMonthlyData(cotisations: Cotisation[]) {
  const map: Record<string, number> = {}
  for (const c of cotisations) {
    const mois = c.date.slice(0, 7)
    map[mois] = (map[mois] ?? 0) + Number(c.montant)
  }
  return Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([mois, montant]) => ({
      mois: new Date(mois + "-01").toLocaleDateString("fr-FR", { month: "short", year: "2-digit" }),
      montant,
    }))
}
