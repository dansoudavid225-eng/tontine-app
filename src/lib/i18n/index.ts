import fr from "./fr"
import en from "./en"
import type { Translations } from "./fr"

export type Locale = "fr" | "en"

const translations: Record<Locale, Translations> = { fr, en }

export function t(key: string, locale: Locale = "fr"): string {
  const keys = key.split(".")
  let value: Record<string, unknown> | string = translations[locale]
  for (const k of keys) {
    if (typeof value === "object" && value !== null && k in value) {
      value = value[k] as Record<string, unknown> | string
    } else {
      return key
    }
  }
  return typeof value === "string" ? value : key
}

export function useLocale(): Locale {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("locale") as Locale | null
    if (stored === "en") return "en"
    return "fr"
  }
  return "fr"
}
