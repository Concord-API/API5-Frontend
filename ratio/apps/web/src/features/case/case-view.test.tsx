import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import {
  answerCaseDetail,
  answerCaseNotFound,
  caseDetail,
} from "../../test/case-detail"
import { renderRoute } from "../../test/render"

const NUMBER = "1000001-23.2024.8.26.0100"

async function renderCase(path = `/processo/${NUMBER}?tema=412`) {
  await renderRoute(path)
  return screen.findByRole("heading", { level: 1 })
}

describe("case view", () => {
  it("loads the case of the number in the URL", async () => {
    const requests = answerCaseDetail()

    await renderCase()

    expect(requests.at(-1)?.pathname).toBe(`/api/cases/${NUMBER}`)
  })

  it("shows the number, the court and the level of the case", async () => {
    answerCaseDetail()

    const heading = await renderCase()

    expect(heading).toHaveTextContent(`Processo ${NUMBER}`)
    expect(screen.getByTestId("case-court")).toHaveTextContent("TJSP · 1º grau")
  })

  it("shows every field the court site publishes", async () => {
    answerCaseDetail()

    await renderCase()
    const fields = screen.getByRole("list", { name: "Dados do processo" })

    expect(fields).toHaveTextContent("ClasseProcedimento Comum Cível")
    expect(fields).toHaveTextContent("AssuntosPlanos de Saúde")
    expect(fields).toHaveTextContent("Órgão julgador2ª Vara Cível")
    expect(fields).toHaveTextContent("Distribuição11.08.2024")
    expect(fields).toHaveTextContent("Decisão20.01.2025 · Procedente")
    expect(fields).toHaveTextContent("SituaçãoEm andamento")
  })

  it("flags a field the court site does not publish instead of filling it", async () => {
    answerCaseDetail()

    await renderCase()
    const judge = screen.getByTestId("case-field-judge")

    expect(judge).toHaveTextContent("Relator ou juiz")
    expect(judge).toHaveTextContent("não publicado pelo site do tribunal")
    expect(judge).toHaveAttribute("data-missing", "true")
  })

  it("lists the public movements in the order of the court site", async () => {
    answerCaseDetail()

    await renderCase()
    const table = screen.getByRole("table", { name: "Movimentações públicas" })
    const [, first, second] = within(table).getAllByRole("row")

    expect(first).toHaveTextContent("20.01.2025Julgada procedente a ação")
    expect(second).toHaveTextContent("11.08.2024Distribuído livremente")
  })

  it("states the source and the extraction date without linking to the court portal", async () => {
    answerCaseDetail()

    await renderCase()

    expect(screen.getByTestId("case-source")).toHaveTextContent(
      "Fonte: TJSP, consulta pública do e-SAJ, extração de 20.11.2026"
    )
    for (const link of screen.getAllByRole("link")) {
      expect(link.getAttribute("href")).not.toContain(caseDetail.source.url)
      expect(link.getAttribute("href")).not.toContain("esaj")
    }
  })

  it("goes back to the theme the case was opened from", async () => {
    answerCaseDetail()

    await renderCase()

    expect(
      screen.getByRole("link", { name: /Voltar ao tema/ })
    ).toHaveAttribute("href", "/tema/412?aba=base")
  })

  it("says when the case is not in the sample", async () => {
    answerCaseNotFound()

    await renderRoute(`/processo/${NUMBER}`)

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Processo não encontrado na amostra do Ratio."
    )
  })

  it("shows the DataJud data of a case whose court site is not a source", async () => {
    answerCaseDetail({
      ...caseDetail,
      court: "STJ",
      courtLevel: "Superior",
      fields: {
        caseClass: "Agravo em Recurso Especial",
        subjects: ["Atraso de vôo", "Indenização por Dano Moral"],
        judgingBody: "Quarta Turma",
        judge: null,
        filedAt: "2026-06-25",
        decisionDate: "2026-10-21",
        decisionResult: "Não-Provimento",
        situation: null,
      },
      missingFields: ["judge", "situation"],
      message: "O DataJud (CNJ) não publica estes campos para este processo.",
      movements: [
        { date: "2026-10-21", description: "Não-Provimento · Quarta Turma" },
      ],
      source: {
        name: "DataJud (CNJ)",
        url: "https://api-publica.datajud.cnj.jus.br/api_publica_stj/_search",
        extractedAt: "2026-10-25T03:04:28Z",
      },
    })

    await renderCase()
    const fields = screen.getByRole("list", { name: "Dados do processo" })

    expect(screen.queryByRole("note")).toBeNull()
    expect(fields).toHaveTextContent("ClasseAgravo em Recurso Especial")
    expect(fields).toHaveTextContent("Decisão21.10.2026 · Não-Provimento")
    expect(screen.getByTestId("case-field-judge")).toHaveTextContent(
      "não publicado pelo DataJud"
    )
    expect(
      screen.getByRole("table", { name: "Movimentações públicas" })
    ).toHaveTextContent("21.10.2026Não-Provimento · Quarta Turma")
    expect(screen.getByTestId("case-source")).toHaveTextContent(
      "Fonte: DataJud (CNJ), extração de 25.10.2026"
    )
  })

  it("links straight to the case on the official court site", async () => {
    const url =
      "https://esaj.tjsp.jus.br/cpopg/search.do?numeroDigitoAnoUnificado=1000001-23.2024"
    answerCaseDetail({ ...caseDetail, link: { url, direct: true } })

    await renderCase()
    const link = screen.getByRole("link", { name: /Consultar no site do TJSP/ })

    expect(link).toHaveAttribute("href", url)
    expect(link).toHaveAttribute("target", "_blank")
    expect(link).toHaveAttribute("rel", "noopener noreferrer")
    expect(screen.queryByText(/busque pelo número/)).toBeNull()
  })

  it("offers the number to copy when the court has no direct link", async () => {
    const url =
      "https://pje-consulta-publica.tjmg.jus.br/pje/ConsultaPublica/listView.seam"
    const notice =
      "Processo do PJe do TJMG: a consulta pública do PJe não abre um processo pelo link; cole o número no campo Processo."
    answerCaseDetail({
      ...caseDetail,
      court: "TJMG",
      link: { url, direct: false, notice },
    })
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })

    await renderCase()
    const block = screen.getByTestId("case-official-link")

    expect(
      screen.getByRole("link", { name: /Consultar no site do TJMG/ })
    ).toHaveAttribute("href", url)
    expect(block).toHaveTextContent(`Busque pelo número ${NUMBER}.`)
    expect(block).toHaveTextContent(notice)
    await userEvent.click(screen.getByRole("button", { name: "Copiar número" }))
    expect(writeText).toHaveBeenCalledWith(NUMBER)
    expect(
      await screen.findByRole("button", { name: "Número copiado" })
    ).toBeInTheDocument()
  })
})
