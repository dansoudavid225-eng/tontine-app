"use client"

import { useState, useEffect } from "react"

export default function LocaleToggle() {
  const [locale, setLocale] = useState<string>("fr")

  useEffect(() => {
    setLocale(localStorage.getItem("locale") || "fr")
  }, [])

  function toggle() {
    const next = locale === "fr" ? "en" : "fr"
    setLocale(next)
    localStorage.setItem("locale", next)
    window.location.reload()
  }

  return (
    <button
      onClick={toggle}
      className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-sm"
    >
      {locale === "fr" ? "EN" : "FR"}
    </button>
  )
}
