import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import type { ThemeShift as ThemeShiftData } from "@/api/shift"
import { ThemeShift } from "./theme-shift"

const rising: ThemeShiftData = {
  earlier: {
    startYear: 2021,
    endYear: 2024,
    upheld: 10,
    judged: 40,
    rate: 0.25,
  },
  recent: {
    startYear: 2025,
    endYear: 2026,
    upheld: 25,
    judged: 40,
    rate: 0.625,
  },
  direction: "alta",
  rateDifference: 0.375,
  pValue: 0.0007,
}

const falling: ThemeShiftData = {
  earlier: {
    startYear: 2021,
    endYear: 2024,
    upheld: 30,
    judged: 50,
    rate: 0.6,
  },
  recent: { startYear: 2025, endYear: 2026, upheld: 15, judged: 50, rate: 0.3 },
  direction: "queda",
  rateDifference: -0.3,
  pValue: 0.0026,
}

describe("ThemeShift", () => {
  it("shows both rates with the n and the years of each window", () => {
    render(<ThemeShift shift={rising} />)

    expect(screen.getByTestId("theme-shift-rates")).toHaveTextContent(
      "procedência 25% (n=40) em 2021–2024 → 63% (n=40) em 2025–2026"
    )
  })

  it("labels a rising shift", () => {
    render(<ThemeShift shift={rising} />)

    expect(screen.getByTestId("theme-shift-direction")).toHaveTextContent(
      "↑ Em alta"
    )
  })

  it("labels a falling shift", () => {
    render(<ThemeShift shift={falling} />)

    expect(screen.getByTestId("theme-shift-direction")).toHaveTextContent(
      "↓ Em queda"
    )
  })

  it("reads the whole shift as one sentence", () => {
    render(<ThemeShift shift={falling} />)

    expect(
      screen.getByText(
        "A procedência caiu de 60% (n=50) em 2021–2024 para 30% (n=50) em 2025–2026"
      )
    ).toBeInTheDocument()
  })
})
