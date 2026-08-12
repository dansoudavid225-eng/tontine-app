"use client"

import { useState, useEffect } from "react"

export default function OfflineDetector() {
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    setOffline(!navigator.onLine)
    const goOffline = () => setOffline(true)
    const goOnline = () => setOffline(false)
    window.addEventListener("offline", goOffline)
    window.addEventListener("online", goOnline)
    return () => {
      window.removeEventListener("offline", goOffline)
      window.removeEventListener("online", goOnline)
    }
  }, [])

  if (!offline) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-yellow-500 text-yellow-900 text-center text-sm py-1 font-medium">
      Mode hors-ligne — les actions (ajout de cotisation, etc.) ne peuvent pas être enregistrées tant que la connexion n&apos;est pas revenue
    </div>
  )
}
