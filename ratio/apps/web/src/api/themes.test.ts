import { http, HttpResponse } from "msw"
import { describe, expect, it } from "vitest"
import { z } from "zod"
import { server } from "../test/server"
import { ApiError } from "./client"
import { fetchThemeDetail, fetchThemes, noFilters } from "./themes"

const contractExample = {
  query: "inscricao indevida",
  total: 1,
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
      additionalCourtCount: 2,
      summary: {
        lead: [
          { text: "Em " },
          { ratio: 0.9861, n: 144, unit: "decisões" },
          { text: ", o pedido foi acolhido." },
        ],
      },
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
  scope: {
    courts: [
      {
        code: "TJMG",
        name: "Tribunal de Justiça de Minas Gerais",
        state: "MG",
      },
      {
        code: "TJRJ",
        name: "Tribunal de Justiça do Rio de Janeiro",
        state: "RJ",
      },
      { code: "TJSP", name: "Tribunal de Justiça de São Paulo", state: "SP" },
    ],
    subject: "cível",
    statement: "TJMG, TJRJ e TJSP",
  },
  filterOptions: {
    courts: [
      {
        code: "TJSP",
        name: "Tribunal de Justiça de São Paulo",
        caseCount: 5412,
      },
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
  },
}

const provenance = contractExample.provenance

const scope = contractExample.scope

const filterOptions = contractExample.filterOptions

function withoutProvenance(body: Record<string, unknown>) {
  const copy = { ...body }
  delete copy.provenance
  return copy
}

function withoutScope(body: Record<string, unknown>) {
  const copy = { ...body }
  delete copy.scope
  return copy
}

function withoutFilterOptions(body: Record<string, unknown>) {
  const copy = { ...body }
  delete copy.filterOptions
  return copy
}

function withoutRelatedDoctrine(body: Record<string, unknown>) {
  const copy = { ...body }
  delete copy.relatedDoctrine
  return copy
}

function respondWith(body: Record<string, unknown>) {
  let requested: URL | undefined
  server.use(
    http.get("/api/themes", ({ request }) => {
      requested = new URL(request.url)
      return HttpResponse.json(body)
    })
  )
  return () => requested
}

describe("fetchThemes", () => {
  it("accepts a response that follows the contract", async () => {
    respondWith(contractExample)

    const list = await fetchThemes({ q: "inscricao indevida" })

    expect(list).toEqual(contractExample)
  })

  it("preserves the court acronyms and the exact additional count", async () => {
    respondWith(contractExample)

    const list = await fetchThemes({ q: "inscricao indevida" })

    expect(list.themes[0].courts).toEqual(["TJMG", "TJSP", "TJRJ"])
    expect(list.themes[0].additionalCourtCount).toBe(2)
  })

  it("preserves the case count of each court in the filter options", async () => {
    respondWith(contractExample)

    const list = await fetchThemes({ q: "inscricao indevida" })

    expect(list.filterOptions.courts).toEqual(
      contractExample.filterOptions.courts
    )
  })

  it("preserves the level options the API offers", async () => {
    respondWith(contractExample)

    const list = await fetchThemes({ q: "inscricao indevida" })

    expect(list.filterOptions.levels).toEqual([
      { code: "first", label: "Primeiro grau" },
      { code: "second", label: "Segundo grau" },
    ])
  })

  it("breaks on the parse when the filter options are missing", async () => {
    respondWith(withoutFilterOptions(contractExample))

    await expect(
      fetchThemes({ q: "inscricao indevida" })
    ).rejects.toBeInstanceOf(z.ZodError)
  })

  it("preserves the period of the theme", async () => {
    respondWith(contractExample)

    const list = await fetchThemes({ q: "inscricao indevida" })

    expect(list.themes[0].periodStartYear).toBe(2019)
    expect(list.themes[0].periodEndYear).toBe(2026)
  })

  it("preserves the lead of the summary", async () => {
    respondWith(contractExample)

    const list = await fetchThemes({ q: "inscricao indevida" })

    expect(list.themes[0].summary?.lead).toEqual([
      { text: "Em " },
      { ratio: 0.9861, n: 144, unit: "decisões" },
      { text: ", o pedido foi acolhido." },
    ])
  })

  it("accepts the fields the contract allows to be null", async () => {
    const theme = {
      ...contractExample.themes[0],
      subjectArea: null,
      outcome: {
        upheld: 1,
        rejected: 0,
        upheldRatio: null,
        polarityLabel: null,
      },
      periodStartYear: null,
      periodEndYear: null,
      lastDecisionDate: null,
      summary: null,
    }
    respondWith({ ...contractExample, themes: [theme] })

    const list = await fetchThemes({ q: "inscricao indevida" })

    expect(list.themes[0].outcome.upheldRatio).toBeNull()
    expect(list.themes[0].summary).toBeNull()
  })

  it("accepts a theme without strength score or level", async () => {
    const theme = {
      ...contractExample.themes[0],
      strengthScore: null,
      level: null,
    }
    respondWith({ ...contractExample, themes: [theme] })

    const list = await fetchThemes({ q: "inscricao indevida" })

    expect(list.themes[0].strengthScore).toBeNull()
    expect(list.themes[0].level).toBeNull()
  })

  it("breaks on the parse when a field is missing", async () => {
    const theme: Record<string, unknown> = { ...contractExample.themes[0] }
    delete theme.strengthScore
    respondWith({ ...contractExample, themes: [theme] })

    await expect(
      fetchThemes({ q: "inscricao indevida" })
    ).rejects.toBeInstanceOf(z.ZodError)
  })

  it("breaks on the parse when the level is not one of the four grades", async () => {
    const theme = { ...contractExample.themes[0], level: "Forte" }
    respondWith({ ...contractExample, themes: [theme] })

    await expect(
      fetchThemes({ q: "inscricao indevida" })
    ).rejects.toBeInstanceOf(z.ZodError)
  })

  it("breaks on the parse when the provenance is missing", async () => {
    respondWith(withoutProvenance(contractExample))

    await expect(
      fetchThemes({ q: "inscricao indevida" })
    ).rejects.toBeInstanceOf(z.ZodError)
  })

  it("breaks on the parse when the scope is missing", async () => {
    respondWith(withoutScope(contractExample))

    await expect(
      fetchThemes({ q: "inscricao indevida" })
    ).rejects.toBeInstanceOf(z.ZodError)
  })

  it("accepts a scope without a statement before the first load", async () => {
    respondWith({
      ...contractExample,
      scope: { courts: [], subject: "cível", statement: null },
    })

    const list = await fetchThemes({ q: "inscricao indevida" })

    expect(list.scope.statement).toBeNull()
  })

  it("sends every chosen filter as a query parameter", async () => {
    const requested = respondWith(contractExample)

    await fetchThemes({
      q: "inscricao indevida",
      filters: {
        courts: ["TJSP", "TJRJ"],
        period: "5y",
        level: "second",
        minStrength: 60,
      },
    })

    const params = requested()?.searchParams
    expect(params?.getAll("court")).toEqual(["TJSP", "TJRJ"])
    expect(params?.get("period")).toBe("5y")
    expect(params?.get("level")).toBe("second")
    expect(params?.get("minStrength")).toBe("60")
  })

  it("sends no filter parameter when no filter is chosen", async () => {
    const requested = respondWith(contractExample)

    await fetchThemes({ q: "inscricao indevida", filters: noFilters })

    expect([...(requested()?.searchParams.keys() ?? [])]).toEqual(["q"])
  })

  it("sends the term and the limit as query parameters", async () => {
    const requested = respondWith({
      query: "atraso de voo",
      total: 0,
      themes: [],
      provenance,
      scope,
      filterOptions,
    })

    await fetchThemes({ q: "atraso de voo", limit: 5 })

    expect(requested()?.pathname).toBe("/api/themes")
    expect(requested()?.searchParams.get("q")).toBe("atraso de voo")
    expect(requested()?.searchParams.get("limit")).toBe("5")
  })

  it("leaves the term out when it is empty", async () => {
    const requested = respondWith({
      query: "",
      total: 0,
      themes: [],
      provenance,
      scope,
      filterOptions,
    })

    await fetchThemes({ q: "" })

    expect(requested()?.searchParams.has("q")).toBe(false)
  })
})

const detailExample = {
  themeKey: 412,
  name: "Inscrição indevida em cadastro de inadimplentes",
  subjectArea: "CONSUMIDOR",
  strengthScore: 78,
  level: "Dominante",
  caseCount: 203,
  judgedCount: 144,
  courtCount: 3,
  periodStartYear: 2021,
  periodEndYear: 2026,
  lastDecisionDate: "2026-08-30",
  summary: {
    lead: [
      { text: "Em " },
      { ratio: 0.9861, n: 144, unit: "decisões" },
      { text: " julgadas, houve acolhimento da pretensão do autor." },
    ],
    body: [
      { text: "Há " },
      { count: 1, unit: "decisão" },
      { text: " no recurso." },
    ],
    textOrigin: "template",
    methodologyVersion: "1.0",
    generatedAt: "2026-09-23",
  },
  outcomeBreakdown: [
    {
      polarityLabel: "acolhimento da pretensão do autor",
      judged: 144,
      categories: [
        { outcome: "Procedente", count: 100, ratio: 0.6944 },
        { outcome: "Parcialmente procedente", count: 42, ratio: 0.2917 },
        { outcome: "Improcedente", count: 2, ratio: 0.0139 },
      ],
    },
  ],
  yearlyAlignments: [
    {
      year: 2023,
      n: 100,
      percentage: 0.69,
      polarityLabel: "acolhimento da pretensão do autor",
    },
    {
      year: 2024,
      n: 120,
      percentage: 0.84,
      polarityLabel: "acolhimento da pretensão do autor",
    },
  ],
  yearlyTrend: {
    fromPercentage: 0.69,
    toPercentage: 0.84,
    polarityLabel: "acolhimento da pretensão do autor",
  },
  precedentSplit: {
    precedent: {
      kind: "Tema",
      number: 952,
      thesis: "O reajuste por faixa etária é válido.",
      judgedAt: "2022-06-01",
      link: "https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?tema=952",
    },
    linkMethod: "embedding_cosine+lexical",
    similarity: 0.8,
    similarityThreshold: 0.6,
    minJudged: 20,
    before: { upheld: 10, judged: 30, rate: 0.333 },
    after: { upheld: 25, judged: 30, rate: 0.833 },
    source: {
      name: "STJ, Precedentes qualificados",
      url: "https://dadosabertos.web.stj.jus.br/dataset/precedentes-qualificados",
      extractedAt: "2026-08-20T09:00:00+00:00",
    },
  },
  partialTreatment:
    "Na nota de força, a procedência em parte conta como acolhimento.",
  unavailable: [
    {
      block: "reporterJudge",
      reason: "sourceUnavailable",
      message: "O DataJud não publica o relator.",
    },
  ],
  relatedDoctrine: {
    threshold: 0.55,
    entries: [
      {
        title: "Dano moral: aspectos históricos e de quantificação",
        authors: "Maria Silva; João Souza",
        journal: "Revista da EMERJ",
        publicationYear: 2021,
        doi: "10.1234/emerj.2021.001",
        link: "https://doi.org/10.1234/emerj.2021.001",
        source: "oai_emerj",
        similarity: 0.854,
        linkMethod: "embedding_cosine+lexical",
        embeddingModel: "paraphrase-multilingual-MiniLM-L12-v2",
      },
    ],
  },
  provenance,
  scope,
  citation:
    "Inscrição indevida em cadastro de inadimplentes — Em 98,6% das 144 decisões julgadas, houve acolhimento da pretensão do autor. Fonte: DataJud/CNJ, 12.418 processos, extração de 28.08.2026. Escopo: TJMG, TJRJ e TJSP, matéria cível. Metodologia 1.0.",
}

const relatedDoctrine = detailExample.relatedDoctrine

const doctrineEntry = relatedDoctrine.entries[0]

function withEntries(entries: Record<string, unknown>[]) {
  return { ...detailExample, relatedDoctrine: { ...relatedDoctrine, entries } }
}

function respondWithDetail(body: Record<string, unknown>, status = 200) {
  let requested: URL | undefined
  server.use(
    http.get("/api/themes/:key", ({ request }) => {
      requested = new URL(request.url)
      return HttpResponse.json(body, {
        status,
        headers:
          status === 200
            ? undefined
            : { "Content-Type": "application/problem+json" },
      })
    })
  )
  return () => requested
}

describe("fetchThemeDetail", () => {
  it("requests the theme by its key and accepts the contract", async () => {
    const requested = respondWithDetail(detailExample)

    const detail = await fetchThemeDetail(412)

    expect(requested()?.pathname).toBe("/api/themes/412")
    expect(detail).toEqual(detailExample)
  })

  it("accepts the fields the contract allows to be null", async () => {
    respondWithDetail({
      ...detailExample,
      subjectArea: null,
      periodStartYear: null,
      periodEndYear: null,
      lastDecisionDate: null,
      summary: null,
      citation: null,
    })

    const detail = await fetchThemeDetail(412)

    expect(detail.lastDecisionDate).toBeNull()
    expect(detail.summary).toBeNull()
    expect(detail.citation).toBeNull()
  })

  it("breaks on the parse when the provenance is missing", async () => {
    respondWithDetail(withoutProvenance(detailExample))

    await expect(fetchThemeDetail(412)).rejects.toBeInstanceOf(z.ZodError)
  })

  it("breaks on the parse when the scope is missing", async () => {
    respondWithDetail(withoutScope(detailExample))

    await expect(fetchThemeDetail(412)).rejects.toBeInstanceOf(z.ZodError)
  })

  it("breaks on the parse when the related doctrine is missing", async () => {
    respondWithDetail(withoutRelatedDoctrine(detailExample))

    await expect(fetchThemeDetail(412)).rejects.toBeInstanceOf(z.ZodError)
  })

  it("breaks on the parse when the related doctrine has no threshold", async () => {
    respondWithDetail({
      ...detailExample,
      relatedDoctrine: { entries: relatedDoctrine.entries },
    })

    await expect(fetchThemeDetail(412)).rejects.toBeInstanceOf(z.ZodError)
  })

  it("accepts the precedent split with its date, both sides and source", async () => {
    respondWithDetail(detailExample)

    const detail = await fetchThemeDetail(412)

    expect(detail.precedentSplit).toEqual(detailExample.precedentSplit)
  })

  it("accepts a theme without a precedent split", async () => {
    respondWithDetail({ ...detailExample, precedentSplit: null })

    const detail = await fetchThemeDetail(412)

    expect(detail.precedentSplit).toBeNull()
  })

  it("reads a missing precedent split as none", async () => {
    const withoutSplit: Record<string, unknown> = { ...detailExample }
    delete withoutSplit.precedentSplit
    respondWithDetail(withoutSplit)

    const detail = await fetchThemeDetail(412)

    expect(detail.precedentSplit).toBeNull()
  })

  it("breaks on the parse when the precedent split has no judgment date", async () => {
    respondWithDetail({
      ...detailExample,
      precedentSplit: {
        ...detailExample.precedentSplit,
        precedent: {
          ...detailExample.precedentSplit.precedent,
          judgedAt: null,
        },
      },
    })

    await expect(fetchThemeDetail(412)).rejects.toBeInstanceOf(z.ZodError)
  })

  it("accepts a theme without related doctrine", async () => {
    respondWithDetail(withEntries([]))

    const detail = await fetchThemeDetail(412)

    expect(detail.relatedDoctrine).toEqual({ threshold: 0.55, entries: [] })
  })

  it("accepts the doctrine fields the backend allows to be null", async () => {
    const entry = {
      ...doctrineEntry,
      authors: null,
      journal: null,
      publicationYear: null,
      doi: null,
      link: null,
      similarity: null,
      embeddingModel: null,
    }
    respondWithDetail(withEntries([entry]))

    const detail = await fetchThemeDetail(412)

    expect(detail.relatedDoctrine.entries).toEqual([entry])
  })

  it.each([
    ["an empty title", { title: "" }],
    ["a link that is not a URL", { link: "doi 10.1234/emerj" }],
    ["a link that is not http", { link: "javascript:alert(1)" }],
    ["no source", { source: undefined }],
    ["no link method", { linkMethod: undefined }],
  ])("breaks on the parse when a doctrine entry has %s", async (_, change) => {
    respondWithDetail(withEntries([{ ...doctrineEntry, ...change }]))

    await expect(fetchThemeDetail(412)).rejects.toBeInstanceOf(z.ZodError)
  })

  it("accepts a theme without a strength score", async () => {
    respondWithDetail({ ...detailExample, strengthScore: null, level: null })

    const detail = await fetchThemeDetail(412)

    expect(detail.strengthScore).toBeNull()
    expect(detail.level).toBeNull()
  })

  it("breaks on the parse when a percentage comes without its judged count", async () => {
    respondWithDetail({
      ...detailExample,
      summary: {
        ...detailExample.summary,
        lead: [{ ratio: 0.9861, unit: "decisões" }],
      },
    })

    await expect(fetchThemeDetail(412)).rejects.toBeInstanceOf(z.ZodError)
  })

  it("breaks on the parse when an unavailable block has a reason outside the contract", async () => {
    respondWithDetail({
      ...detailExample,
      unavailable: [{ ...detailExample.unavailable[0], reason: "unknown" }],
    })

    await expect(fetchThemeDetail(412)).rejects.toBeInstanceOf(z.ZodError)
  })

  it("breaks on the parse when the text origin is not template or curated", async () => {
    respondWithDetail({
      ...detailExample,
      summary: { ...detailExample.summary, textOrigin: "llm" },
    })

    await expect(fetchThemeDetail(412)).rejects.toBeInstanceOf(z.ZodError)
  })

  it("accepts an outcome category without a ratio below the percentage floor", async () => {
    respondWithDetail({
      ...detailExample,
      outcomeBreakdown: [
        {
          polarityLabel: "acolhimento da pretensão do autor",
          judged: 1,
          categories: [{ outcome: "Procedente", count: 1, ratio: null }],
        },
      ],
    })

    const detail = await fetchThemeDetail(412)

    expect(detail.outcomeBreakdown[0].categories[0].ratio).toBeNull()
  })

  it("breaks on the parse when an outcome family comes without its judged count", async () => {
    const family: Record<string, unknown> = {
      ...detailExample.outcomeBreakdown[0],
    }
    delete family.judged
    respondWithDetail({ ...detailExample, outcomeBreakdown: [family] })

    await expect(fetchThemeDetail(412)).rejects.toBeInstanceOf(z.ZodError)
  })

  it("breaks on the parse when the provenance comes without its extraction date", async () => {
    const source: Record<string, unknown> = {
      ...detailExample.provenance.sources[0],
    }
    delete source.extractedAt
    respondWithDetail({
      ...detailExample,
      provenance: { ...detailExample.provenance, sources: [source] },
    })

    await expect(fetchThemeDetail(412)).rejects.toBeInstanceOf(z.ZodError)
  })

  it("breaks on the parse when a header field is missing", async () => {
    const body: Record<string, unknown> = { ...detailExample }
    delete body.caseCount
    respondWithDetail(body)

    await expect(fetchThemeDetail(412)).rejects.toBeInstanceOf(z.ZodError)
  })

  it("rejects with the status and the detail when the theme does not exist", async () => {
    respondWithDetail(
      {
        title: "Recurso não encontrado",
        status: 404,
        detail: "Tema não encontrado.",
      },
      404
    )

    const error = await fetchThemeDetail(999999).catch((reason) => reason)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(404)
    expect(error.detail).toBe("Tema não encontrado.")
  })
})

const risingShift = {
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

describe("theme shift", () => {
  it("preserves the shift of a theme in the search", async () => {
    respondWith({
      ...contractExample,
      themes: [{ ...contractExample.themes[0], shift: risingShift }],
    })

    const list = await fetchThemes({ q: "inscricao indevida" })

    expect(list.themes[0].shift).toEqual(risingShift)
  })

  it("preserves the shift of a theme in the detail", async () => {
    respondWithDetail({ ...detailExample, shift: risingShift })

    const detail = await fetchThemeDetail(412)

    expect(detail.shift).toEqual(risingShift)
  })

  it("accepts a theme without shift", async () => {
    respondWithDetail({ ...detailExample, shift: null })

    const detail = await fetchThemeDetail(412)

    expect(detail.shift ?? null).toBeNull()
  })

  it("breaks on the parse when the direction is unknown", async () => {
    respondWithDetail({
      ...detailExample,
      shift: { ...risingShift, direction: "up" },
    })

    await expect(fetchThemeDetail(412)).rejects.toBeInstanceOf(z.ZodError)
  })
})
