import { describe, it, expect } from "vitest"
import { formatCurrency, formatDate, cn } from "@/lib/utils"

describe("formatCurrency", () => {
  it("formate un nombre en F CFA", () => {
    expect(formatCurrency(1500)).toBe("1 500 F CFA")
  })

  it("formate une chaîne numérique", () => {
    expect(formatCurrency("25000")).toBe("25 000 F CFA")
  })

  it("formate zéro", () => {
    expect(formatCurrency(0)).toBe("0 F CFA")
  })
})

describe("formatDate", () => {
  it("formate une date ISO en français", () => {
    const result = formatDate("2026-07-15")
    expect(result).toContain("juil")
  })
})

describe("cn", () => {
  it("concatène les classes", () => {
    expect(cn("foo", "bar")).toBe("foo bar")
  })

  it("filtre les valeurs fausses", () => {
    expect(cn("foo", false, null, undefined, "bar")).toBe("foo bar")
  })
})
