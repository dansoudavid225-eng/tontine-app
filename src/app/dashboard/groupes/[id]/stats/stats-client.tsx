"use client"

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line,
} from "recharts"
import { formatCurrency } from "@/lib/utils"
import type { Membre, Cotisation } from "@/lib/types"

export default function StatsClient({
  membres,
  cotisations,
}: {
  membres: Membre[]
  cotisations: Cotisation[]
}) {
  const totalCotisations = cotisations.reduce((s, c) => s + Number(c.montant), 0)
  const moyenne = membres.length > 0 ? totalCotisations / membres.length : 0

  const monthlyMap: Record<string, number> = {}
  for (const c of cotisations) {
    const month = c.date.slice(0, 7)
    monthlyMap[month] = (monthlyMap[month] ?? 0) + Number(c.montant)
  }
  const monthlyData = Object.entries(monthlyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([mois, total]) => ({
      mois: new Date(mois + "-01").toLocaleDateString("fr-FR", { month: "short", year: "2-digit" }),
      total,
    }))

  const topMembres = [...membres]
    .map((m) => ({
      nom: m.nom,
      total: cotisations
        .filter((c) => c.membre_id === m.id)
        .reduce((s, c) => s + Number(c.montant), 0),
    }))
    .sort((a, b) => b.total - a.total)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm">Total cotisations</p>
          <p className="text-2xl font-bold">{formatCurrency(totalCotisations)}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm">Moyenne par membre</p>
          <p className="text-2xl font-bold">{formatCurrency(moyenne)}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm">Nombre de cotisations</p>
          <p className="text-2xl font-bold">{cotisations.length}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
        <h3 className="font-semibold mb-4">Évolution des cotisations</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="mois" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip />
            <Line type="monotone" dataKey="total" stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
        <h3 className="font-semibold mb-4">Top cotisants</h3>
        <ResponsiveContainer width="100%" height={Math.max(200, topMembres.length * 40)}>
          <BarChart data={topMembres} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis type="number" stroke="#9ca3af" />
            <YAxis dataKey="nom" type="category" stroke="#9ca3af" width={120} />
            <Tooltip />
            <Bar dataKey="total" fill="#16a34a" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
