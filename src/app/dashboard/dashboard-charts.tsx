"use client"

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from "recharts"
import type { Groupe } from "@/lib/types"

const COLORS = ["#2563eb", "#16a34a", "#ca8a04", "#dc2626", "#8b5cf6", "#06b6d4"]

export default function DashboardCharts({
  groupes,
  chartData,
}: {
  groupes: Groupe[]
  chartData?: { mois: string; total: number }[]
}) {
  const pieData = groupes.map((g) => ({
    name: g.nom,
    value: Number(g.montant_cotisation),
  }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {chartData && chartData.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6 lg:col-span-2">
          <h3 className="font-semibold mb-4">Cotisations des 6 derniers mois</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="mois" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip formatter={(v: number) => `${v.toLocaleString()} F`} />
              <Line type="monotone" dataKey="total" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
        <h3 className="font-semibold mb-4">Montants des cotisations par groupe</h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label={({ name, value }) => `${name} (${value.toLocaleString()} F)`}
            >
              {pieData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6">
        <h3 className="font-semibold mb-4">Types de tontine</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart
            data={[
              {
                name: "Tournante",
                count: groupes.filter((g) => g.type === "tournante").length,
              },
              {
                name: "Épargne",
                count: groupes.filter((g) => g.type === "epargne").length,
              },
            ]}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip />
            <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
