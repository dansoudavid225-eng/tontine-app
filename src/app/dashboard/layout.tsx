"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { logout } from "@/lib/actions"
import ThemeToggle from "@/components/theme-toggle"
import LocaleToggle from "@/lib/i18n/locale-toggle"
import OfflineDetector from "@/components/offline-detector"
import NetworkStatus from "@/components/network-status"
import { useEffect } from "react"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {})
    }
    async function registerSW() {
      if ("serviceWorker" in navigator) {
        try {
          const reg = await navigator.serviceWorker.register("/sw.js")
          if (reg.active) console.log("SW enregistré")
        } catch {}
      }
    }
    registerSW()
  }, [])

  return (
    <>
      <OfflineDetector />
      <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950 pt-7">
        <aside className="w-64 bg-white dark:bg-gray-900 border-r dark:border-gray-800 p-4 flex flex-col shrink-0">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold">Gestion Tontines</h2>
          <div className="flex items-center gap-1">
            <LocaleToggle />
            <ThemeToggle />
          </div>
        </div>
        <nav className="flex flex-col gap-2 flex-1">
          <Link
            href="/dashboard"
            className={`p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 ${
              pathname === "/dashboard" ? "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium" : ""
            }`}
          >
            Tableau de bord
          </Link>
          <Link
            href="/dashboard/groupes"
            className={`p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 ${
              pathname.startsWith("/dashboard/groupes")
                ? "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium"
                : ""
            }`}
          >
            Groupes
          </Link>
          <Link
            href="/dashboard/profil"
            className={`p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 ${
              pathname === "/dashboard/profil"
                ? "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium"
                : ""
            }`}
          >
            Mon profil
          </Link>
        </nav>
        <form action={logout}>
          <button
            type="submit"
            className="w-full p-2 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 text-left"
          >
            Déconnexion
          </button>
        </form>
        <NetworkStatus />
      </aside>
      <main className="flex-1 p-4 md:p-8 overflow-auto">{children}</main>
    </div>
    </>
  )
}
