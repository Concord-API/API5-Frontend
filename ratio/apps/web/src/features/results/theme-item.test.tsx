import { screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import type { ThemeSummary } from "@/api/themes"
import { renderInRouter } from "../../test/render"
import { ThemeItem } from "./theme-item"

const completeTheme: ThemeSummary = {
  themeKey: 412,
  name: "Inscrição indevida em cadastro de inadimplentes gera dano moral in re ipsa",
  subjectArea: "CONSUMIDOR",
  judgedCount: 12418,
  strengthScore: 77,
  level: "Dominante",
  outcome: {
    upheld: 10183,
    rejected: 2235,
    upheldRatio: 0.82,
    polarityLabel: "acolhimento da pretensão do autor",
  },
  periodStartYear: 2021,
  periodEndYear: 2026,
  lastDecisionDate: "2026-08-21",
  courts: ["STJ", "TJSP", "TJMG"],
  additionalCourtCount: 2,
  summary: {
    lead: [
      {
        text: "Predomina o entendimento de que a negativação indevida dispensa prova do abalo.",
      },
    ],
  },
}

async function renderItem(theme: ThemeSummary) {
  await renderInRouter(
    <ul>
      <ThemeItem
        theme={theme}
        fromSearch={{ q: "inscricao indevida", total: 5 }}
      />
    </ul>
  )
}

describe("ThemeItem", () => {
  it("renders every field of a complete item", async () => {
    await renderItem(completeTheme)

    const link = screen.getByRole("link", { name: completeTheme.name })
    expect(link).toHaveAttribute("href", "/tema/412")
    expect(
      within(link).getByRole("img", {
        name: "Força do entendimento: 77 de 100, Dominante",
      })
    ).toHaveTextContent("77/100")
    expect(within(link).getByTestId("subject-area")).toHaveTextContent(
      "CONSUMIDOR"
    )
    expect(within(link).getByRole("heading", { level: 2 })).toHaveTextContent(
      completeTheme.name
    )
    expect(within(link).getByTestId("theme-summary")).toHaveTextContent(
      "Predomina o entendimento de que a negativação indevida dispensa prova do abalo."
    )
    const courts = within(link).getByRole("list", { name: "Tribunais" })
    expect(
      within(courts)
        .getAllByRole("listitem")
        .map((court) => court.textContent)
    ).toEqual(["STJ", "TJSP", "TJMG", "+2"])
    expect(within(link).getByTestId("theme-facts")).toHaveTextContent(
      "2021 — 2026 · última decisão 21.08.2026"
    )
    expect(within(link).getByTestId("alignment-bar")).toBeInTheDocument()
    expect(within(link).getByTestId("alignment-label")).toHaveTextContent(
      "o autor ganhou em 82% · 12.418 decisões"
    )
  })

  it("renders an item whose nullable fields are null", async () => {
    await renderItem({
      ...completeTheme,
      subjectArea: null,
      judgedCount: 1,
      outcome: {
        upheld: 1,
        rejected: 0,
        upheldRatio: null,
        polarityLabel: "acolhimento da pretensão do autor",
      },
      periodStartYear: null,
      periodEndYear: null,
      lastDecisionDate: null,
      courts: ["TJSP"],
      additionalCourtCount: 0,
      summary: null,
    })

    const link = screen.getByRole("link", { name: completeTheme.name })
    expect(within(link).getByText("1 decisão")).toBeInTheDocument()
    expect(
      within(link).getByRole("list", { name: "Tribunais" })
    ).toHaveTextContent("TJSP")
    expect(within(link).queryByTestId("subject-area")).toBeNull()
    expect(within(link).queryByTestId("theme-summary")).toBeNull()
    expect(within(link).queryByTestId("theme-facts")).toBeNull()
    expect(within(link).queryByTestId("alignment-bar")).toBeNull()
    expect(within(link).queryByTestId("additional-courts")).toBeNull()
    expect(within(link).queryByText(/%/)).toBeNull()
  })

  it("says which courts the numbers come from when a court filter narrows them", async () => {
    await renderItem({ ...completeTheme, numbersCourts: ["STF", "STJ"] })

    expect(screen.getByTestId("numbers-courts")).toHaveTextContent(
      "Números de STF e STJ"
    )
  })

  it("says nothing about the courts when the numbers cover the whole theme", async () => {
    await renderItem({ ...completeTheme, numbersCourts: null })

    expect(screen.queryByTestId("numbers-courts")).toBeNull()
  })

  it("shows the score without a textual grade below the minimum", async () => {
    await renderItem({ ...completeTheme, level: null })

    const link = screen.getByRole("link", { name: completeTheme.name })
    expect(
      within(link).getByRole("img", {
        name: "Força do entendimento: 77 de 100",
      })
    ).toHaveTextContent("77")
    expect(within(link).queryByTestId("strength-grade")).toBeNull()
    expect(link).not.toHaveTextContent(
      /Consolidada|Dominante|Em formação|Divergente/
    )
  })

  it("shows a dash in the circle when the theme has no strength score", async () => {
    await renderItem({ ...completeTheme, strengthScore: null, level: null })

    const link = screen.getByRole("link", { name: completeTheme.name })
    expect(within(link).getByText("—")).toBeInTheDocument()
    expect(within(link).getByText("/100")).toBeInTheDocument()
  })

  it("shows the shift of a theme that shifted", async () => {
    await renderItem({
      ...completeTheme,
      shift: {
        earlier: {
          startYear: 2021,
          endYear: 2024,
          upheld: 30,
          judged: 50,
          rate: 0.6,
        },
        recent: {
          startYear: 2025,
          endYear: 2026,
          upheld: 15,
          judged: 50,
          rate: 0.3,
        },
        direction: "queda",
        rateDifference: -0.3,
        pValue: 0.0026,
      },
    })

    const link = screen.getByRole("link", { name: completeTheme.name })
    expect(within(link).getByTestId("theme-shift-rates")).toHaveTextContent(
      "procedência 60% (n=50) em 2021–2024 → 30% (n=50) em 2025–2026"
    )
  })

  it("shows no shift for a theme that did not shift", async () => {
    await renderItem({ ...completeTheme, shift: null })

    expect(screen.queryByTestId("theme-shift")).not.toBeInTheDocument()
  })
})
