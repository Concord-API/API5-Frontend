import { delay, http, HttpResponse } from "msw"
import type { Scope } from "../api/scope"
import type { FilterOptions, ThemeList } from "../api/themes"
import { server } from "./server"

export const declaredScope: Scope = {
  courts: [
    { code: "TJMG", name: "Tribunal de Justiça de Minas Gerais", state: "MG" },
    {
      code: "TJRJ",
      name: "Tribunal de Justiça do Rio de Janeiro",
      state: "RJ",
    },
    { code: "TJSP", name: "Tribunal de Justiça de São Paulo", state: "SP" },
  ],
  subject: "cível",
  statement: "TJMG, TJRJ e TJSP",
}

export const filterOptions: FilterOptions = {
  courts: [
    { code: "TJSP", name: "Tribunal de Justiça de São Paulo", caseCount: 5412 },
    {
      code: "TJMG",
      name: "Tribunal de Justiça de Minas Gerais",
      caseCount: 2108,
    },
    {
      code: "TJRJ",
      name: "Tribunal de Justiça do Rio de Janeiro",
      caseCount: 0,
    },
  ],
  levels: [
    { code: "first", label: "Primeiro grau" },
    { code: "second", label: "Segundo grau" },
  ],
}

export const fullList: ThemeList = {
  query: "inscricao indevida",
  total: 3,
  themes: [
    {
      themeKey: 412,
      name: "Inscrição indevida em cadastro de inadimplentes",
      subjectArea: "CONSUMIDOR",
      judgedCount: 144,
      strengthScore: 78,
      level: "Dominante",
      outcome: {
        upheld: 142,
        rejected: 2,
        upheldRatio: 0.9861,
        polarityLabel: "acolhimento da pretensão do autor",
      },
      periodStartYear: 2019,
      periodEndYear: 2026,
      lastDecisionDate: "2026-08-30",
      courts: ["TJMG", "TJSP", "TJRJ"],
      additionalCourtCount: 0,
      summary: {
        lead: [
          { text: "Em " },
          { ratio: 0.9861, n: 144, unit: "decisões" },
          { text: ", o pedido de indenização foi acolhido." },
        ],
      },
    },
    {
      themeKey: 518,
      name: "Súmula 385 afasta a indenização quando há anotação preexistente",
      subjectArea: "BANCARIO",
      judgedCount: 12418,
      strengthScore: 71,
      level: "Dominante",
      outcome: {
        upheld: 3104,
        rejected: 9314,
        upheldRatio: 0.25,
        polarityLabel: "acolhimento da pretensão do autor",
      },
      periodStartYear: 2026,
      periodEndYear: 2026,
      lastDecisionDate: "2026-08-19",
      courts: ["TJSP", "TJRJ", "TJMG"],
      additionalCourtCount: 2,
      summary: {
        lead: [
          { text: "A anotação preexistente afastou a indenização em " },
          { count: 9314, unit: "decisões" },
          { text: "." },
        ],
      },
    },
    {
      themeKey: 733,
      name: "Quantum indenizatório por negativação indevida",
      subjectArea: null,
      judgedCount: 1,
      strengthScore: 63,
      level: "Em formação",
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
    },
  ],
  provenance: {
    sources: [
      {
        block: "cases",
        source: "datajud",
        name: "DataJud/CNJ",
        sourceUrl: "https://www.cnj.jus.br/sistemas/datajud/",
        extractedAt: "2026-08-28T13:00:00+00:00",
        count: 12418,
      },
    ],
    methodologyVersion: "1.0",
  },
  scope: declaredScope,
  filterOptions,
}

export const emptyList: ThemeList = {
  query: "contrato de arrendamento de satelite",
  total: 0,
  themes: [],
  provenance: fullList.provenance,
  scope: declaredScope,
  filterOptions,
}

export const shortTermProblem = {
  type: "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  title: "Requisição inválida",
  status: 400,
  detail: "Digite ao menos 3 caracteres para buscar.",
}

export function answerThemes(body: unknown = fullList) {
  const requests: URL[] = []
  server.use(
    http.get("/api/themes", ({ request }) => {
      requests.push(new URL(request.url))
      return HttpResponse.json(body as Record<string, unknown>)
    })
  )
  return requests
}

export function answerShortTerm() {
  server.use(
    http.get("/api/themes", () =>
      HttpResponse.json(shortTermProblem, {
        status: 400,
        headers: { "Content-Type": "application/problem+json" },
      })
    )
  )
}

export function answerNetworkError() {
  server.use(http.get("/api/themes", () => HttpResponse.error()))
}

export function answerNever() {
  server.use(
    http.get("/api/themes", async () => {
      await delay("infinite")
      return HttpResponse.json(fullList)
    })
  )
}

export const shiftingThemes = {
  total: 2,
  themes: [
    {
      themeKey: 2,
      name: "Cobrança indevida",
      subjectArea: "CONSUMIDOR",
      shift: {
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
        direction: "alta" as const,
        rateDifference: 0.375,
        pValue: 0.0007,
      },
    },
    {
      themeKey: 1,
      name: "Juros abusivos",
      subjectArea: "BANCARIO",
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
        direction: "queda" as const,
        rateDifference: -0.3,
        pValue: 0.0026,
      },
    },
  ],
  provenance: fullList.provenance,
  unavailable: [],
}

export const noShiftingThemes = {
  total: 0,
  themes: [],
  provenance: fullList.provenance,
  unavailable: [
    {
      block: "themeShifts",
      reason: "notApplicable" as const,
      message:
        "Nenhum tema mudou de forma significativa entre 2021–2024 e 2025–2026.",
    },
  ],
}
