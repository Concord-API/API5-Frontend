import { delay, http, HttpResponse } from "msw"
import { server } from "./server"
import { declaredScope } from "./themes"

export const meritFamily = {
  polarityLabel: "acolhimento da pretensão do autor",
  judged: 144,
  categories: [
    { outcome: "Procedente", count: 100, ratio: 0.6944 },
    { outcome: "Parcialmente procedente", count: 42, ratio: 0.2917 },
    { outcome: "Improcedente", count: 2, ratio: 0.0139 },
  ],
}

export const appealFamily = {
  polarityLabel: "acolhimento da pretensão de quem recorreu",
  judged: 30,
  categories: [
    { outcome: "Procedente", count: 12, ratio: 0.4 },
    { outcome: "Parcialmente procedente", count: 3, ratio: 0.1 },
    { outcome: "Improcedente", count: 15, ratio: 0.5 },
  ],
}

export const belowFloorFamily = {
  polarityLabel: "acolhimento da pretensão de quem recorreu",
  judged: 1,
  categories: [
    { outcome: "Procedente", count: 1, ratio: null },
    { outcome: "Parcialmente procedente", count: 0, ratio: null },
    { outcome: "Improcedente", count: 0, ratio: null },
  ],
}

export const precedentSplitFixture = {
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
}

export const themeDetail = {
  themeKey: 412,
  name: "Inscrição indevida em cadastro de inadimplentes",
  subjectArea: "CONSUMIDOR",
  strengthScore: 78,
  level: "Dominante",
  caseCount: 12418,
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
    body: [{ text: "As decisões vêm de 3 tribunais, entre 2021 e 2026." }],
    textOrigin: "template",
    methodologyVersion: "1.0",
    generatedAt: "2026-09-23",
  },
  outcomeBreakdown: [meritFamily],
  courtAlignments: [
    {
      courtCode: "TJSP",
      n: 100,
      percentage: 0.6944,
      polarityLabel: "acolhimento da pretensão do autor",
      decisions: 1240,
      lastDecisionDate: "2026-08-30",
    },
    {
      courtCode: "TJRJ",
      n: 44,
      percentage: 0.6591,
      polarityLabel: "acolhimento da pretensão do autor",
      decisions: 530,
      lastDecisionDate: "2026-06-11",
    },
  ],
  yearlyAlignments: [],
  yearlyTrend: null,
  precedentSplit: null,
  partialTreatment:
    "Na nota de força, a procedência em parte conta como acolhimento.",
  unavailable: [
    {
      block: "caseLawCitation",
      reason: "sourceUnavailable",
      message:
        "A citação de acórdão depende do inteiro teor da decisão, e os tribunais do escopo bloqueiam a coleta desse texto.",
    },
    {
      block: "citedDecisions",
      reason: "sourceUnavailable",
      message:
        "As decisões citadas dependem do inteiro teor, que os tribunais do escopo não liberam para coleta.",
    },
    {
      block: "amountAwarded",
      reason: "sourceUnavailable",
      message:
        "O valor fixado não é campo estruturado no DataJud; ele só existe no inteiro teor da decisão.",
    },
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
        title: "Dano moral e inscrição indevida em cadastros de inadimplentes",
        authors: "Silva, Ana Paula; Souza, Carlos",
        journal: "Revista de Direito do Consumidor",
        publicationYear: 2021,
        doi: "10.1590/rdc.2021.0412",
        link: "https://doi.org/10.1590/rdc.2021.0412",
        source: "doaj",
        similarity: 0.7134,
        linkMethod: "embedding_cosine+lexical",
        embeddingModel: "paraphrase-multilingual-MiniLM-L12-v2",
      },
      {
        title: "A negativação indevida e o dano moral presumido",
        authors: null,
        journal: "Revista Brasileira de Direito Civil",
        publicationYear: 2023,
        doi: null,
        link: "https://rbdcivil.ibdcivil.org.br/rbdc/article/view/812",
        source: "doaj",
        similarity: 0.6821,
        linkMethod: "embedding_cosine+lexical",
        embeddingModel: "paraphrase-multilingual-MiniLM-L12-v2",
      },
      {
        title:
          "Cadastros de proteção ao crédito e o dever de notificação prévia",
        authors: "Pereira, João",
        journal: "Revista da EMERJ",
        publicationYear: 2019,
        doi: null,
        link: null,
        source: "oai_emerj",
        similarity: 0.6317,
        linkMethod: "embedding_cosine+lexical",
        embeddingModel: "paraphrase-multilingual-MiniLM-L12-v2",
      },
      {
        title: "Responsabilidade civil dos bancos de dados de consumidores",
        authors: "Lima, Beatriz",
        journal: null,
        publicationYear: null,
        doi: null,
        link: "https://www.indexlaw.org/index.php/rdc/article/view/5530",
        source: "oai_indexlaw",
        similarity: 0.5702,
        linkMethod: "embedding_cosine+lexical",
        embeddingModel: "paraphrase-multilingual-MiniLM-L12-v2",
      },
    ],
  },
  provenance: {
    sources: [
      {
        block: "cases",
        source: "datajud",
        name: "DataJud/CNJ",
        sourceUrl: "https://www.cnj.jus.br/sistemas/datajud/",
        extractedAt: "2026-08-28T13:00:00+00:00",
        count: 203,
      },
      {
        block: "doctrine",
        source: "doaj",
        name: "DOAJ",
        sourceUrl: "https://doaj.org/",
        extractedAt: "2026-09-02T11:00:00+00:00",
        count: 4,
      },
    ],
    methodologyVersion: "1.0",
  },
  scope: declaredScope,
  citation:
    "Inscrição indevida em cadastro de inadimplentes — Em 98,6% das 144 decisões julgadas, houve acolhimento da pretensão do autor. Fonte: DataJud/CNJ, 203 processos, extração de 28.08.2026. Escopo: TJMG, TJRJ e TJSP, matéria cível. Metodologia 1.0.",
}

export const risingShift = {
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

export const themeNotFoundProblem = {
  type: "https://tools.ietf.org/html/rfc9110#section-15.5.5",
  title: "Recurso não encontrado",
  status: 404,
  detail: "Tema não encontrado.",
}

export const divergentCourt = {
  courtCode: "TJMG",
  n: 20,
  percentage: 0.55,
  outsidePanels: 0,
  panels: [
    {
      name: "1ª Câmara Cível",
      n: 10,
      percentage: 0.9,
      distanceInPoints: 35,
      divergent: true,
    },
    {
      name: "2ª Câmara Cível",
      n: 10,
      percentage: 0.2,
      distanceInPoints: -35,
      divergent: true,
    },
  ],
}

export const alignedCourt = {
  courtCode: "STJ",
  n: 12,
  percentage: 0.4167,
  outsidePanels: 4,
  panels: [
    {
      name: "Terceira Turma",
      n: 8,
      percentage: 0.5,
      distanceInPoints: 8.3,
      divergent: false,
    },
  ],
}

export const crowdedCourt = {
  courtCode: "TJSP",
  n: 120,
  percentage: 0.5,
  outsidePanels: 0,
  panels: Array.from({ length: 12 }, (_, index) => ({
    name: `${index + 1}ª Câmara de Direito Público`,
    n: 10,
    percentage: 0.5,
    distanceInPoints: 0,
    divergent: false,
  })),
}

export const themePanels = {
  themeKey: 412,
  basis: "provimento do recurso (pretensão de quem recorreu)",
  rule: { divergencePoints: 20, minJudgedForDivergence: 5 },
  courts: [alignedCourt, divergentCourt],
}

export const noPanels = { ...themePanels, courts: [] }

export function answerThemePanels(body: Record<string, unknown> = themePanels) {
  const requests: URL[] = []
  server.use(
    http.get("/api/themes/:key/panels", ({ request }) => {
      requests.push(new URL(request.url))
      return HttpResponse.json(body)
    })
  )
  return requests
}

export function answerThemePanelsError() {
  server.use(
    http.get("/api/themes/:key/panels", () =>
      HttpResponse.json({ detail: "Falha" }, { status: 500 })
    )
  )
}

export const tjspCase = {
  caseNumber: "1004832-11.2024.8.26.0100",
  courtCode: "TJSP",
  judgingBody: "22ª Câmara de Direito Privado",
  caseClass: "Apelação Cível",
  courtLevel: "Second",
  decisionDate: "2026-08-21",
  outcome: "Procedente",
  source: "datajud",
  sourceLink:
    "https://esaj.tjsp.jus.br/cpopg/show.do?processo.numero=1004832-11.2024.8.26.0100",
  sourceLinkType: "direto",
  sealed: false,
}

export const tjmgCase = {
  ...tjspCase,
  caseNumber: "5009127-64.2023.8.13.0024",
  courtCode: "TJMG",
  judgingBody: "11ª Câmara Cível",
  decisionDate: "2026-08-18",
  outcome: "Improcedente",
  sourceLink: "https://www.tjmg.jus.br/portal-tjmg/",
  sourceLinkType: "portal",
}

export const sealedCase = {
  caseNumber: null,
  courtCode: null,
  judgingBody: null,
  caseClass: null,
  courtLevel: null,
  decisionDate: null,
  outcome: null,
  source: null,
  sourceLink: null,
  sourceLinkType: null,
  sealed: true,
}

export const themeCases = {
  themeKey: 412,
  cases: [tjspCase, tjmgCase, sealedCase],
  total: 145,
  ordering:
    "julgamento mais recente primeiro; empate pelo número do processo; processos em sigilo no fim",
  shown: 3,
  sampleLabel: "3 de 145 decisões",
  exportCeiling: 10000,
  unavailable: [
    {
      block: "reporterJudge",
      reason: "sourceUnavailable",
      message: "O DataJud não publica o relator.",
    },
    {
      block: "amountAwarded",
      reason: "sourceUnavailable",
      message:
        "O valor fixado não é campo estruturado no DataJud; ele só existe no inteiro teor da decisão.",
    },
  ],
}

export const noCases = {
  ...themeCases,
  cases: [],
  total: 0,
  shown: 0,
  sampleLabel: "0 de 0 decisões",
}

export function answerThemeCases(body: Record<string, unknown> = themeCases) {
  const requests: URL[] = []
  server.use(
    http.get("/api/themes/:key/cases", ({ request }) => {
      requests.push(new URL(request.url))
      return HttpResponse.json(body)
    })
  )
  return requests
}

export const themeRulings = {
  themeKey: 412,
  source: {
    name: "STJ, Espelhos de acórdãos",
    url: "https://dadosabertos.web.stj.jus.br/dataset/espelhos-de-acordaos-primeira-secao",
    extractedAt: "2026-11-01T10:00:00+00:00",
  },
  rulings: [
    {
      sourceId: "2",
      caseNumber: "0000002-00.2020.3.00.0000",
      court: "STJ",
      judgingBody: "Segunda Seção",
      judgedAt: "2025-02-10",
      summary: "Ementa mais recente publicada pelo STJ.",
      link: "https://processo.stj.jus.br/2",
      tie: { method: "caseNumber", similarity: null, threshold: null },
    },
    {
      sourceId: "1",
      caseNumber: "0000001-00.2020.3.00.0000",
      court: "STJ",
      judgingBody: "Terceira Turma",
      judgedAt: "2024-01-05",
      summary: "Ementa anterior publicada pelo STJ.",
      link: "https://processo.stj.jus.br/1",
      tie: { method: "similarity", similarity: 0.7213, threshold: 0.55 },
    },
  ],
  total: 12,
  ordering:
    "julgamento mais recente primeiro; empate pelo tribunal e identificador da fonte",
  shown: 2,
  sampleLabel: "2 de 12 decisões",
}

export const noRulings = {
  ...themeRulings,
  source: { ...themeRulings.source, extractedAt: null },
  rulings: [],
  total: 0,
  shown: 0,
  sampleLabel: "0 de 0 decisões",
}

export function answerThemeRulings(
  body: Record<string, unknown> = themeRulings
) {
  const requests: URL[] = []
  server.use(
    http.get("/api/themes/:key/rulings", ({ request }) => {
      requests.push(new URL(request.url))
      return HttpResponse.json(body)
    })
  )
  return requests
}

const temaLink = (number: number) =>
  `https://processo.stj.jus.br/repetitivos/temas_repetitivos/pesquisa.jsp?novaConsulta=true&tipo_pesquisa=T&cod_tema_inicial=${number}&cod_tema_final=${number}`

export const precedentSource = {
  name: "STJ, Precedentes qualificados",
  url: "https://dadosabertos.web.stj.jus.br/dataset/precedentes-qualificados",
  extractedAt: "2026-10-20T10:00:00+00:00",
}

export function thesis(
  number: number,
  overrides: Record<string, unknown> = {}
) {
  return {
    kind: "Tema",
    number,
    thesis: `Tese firmada no Tema ${number}.`,
    question: `Questão do Tema ${number}.`,
    status: "Trânsito em Julgado",
    judgedAt: "2016-12-14",
    judgingBody: "Segunda Seção",
    link: temaLink(number),
    type: "tema_repetitivo",
    statusDate: "2017-03-02",
    suspendsCases: false,
    leadingCases: [],
    ...overrides,
  }
}

export const themePrecedents = {
  themeKey: 412,
  source: precedentSource,
  precedents: [
    thesis(952, {
      thesis:
        "O reajuste de mensalidade de plano de saúde fundado na mudança de faixa etária é válido.",
    }),
    thesis(1016, { judgedAt: "2022-03-23", status: "Acórdão Publicado" }),
  ],
}

export const noPrecedents = {
  themeKey: 412,
  source: { ...precedentSource, extractedAt: null },
  precedents: [],
}

export function answerThemePrecedents(
  body: Record<string, unknown> = themePrecedents
) {
  const requests: URL[] = []
  server.use(
    http.get("/api/themes/:key/precedents", ({ request }) => {
      requests.push(new URL(request.url))
      return HttpResponse.json(body)
    })
  )
  return requests
}

export function answerThemeDetail(body: Record<string, unknown> = themeDetail) {
  const requests: URL[] = []
  server.use(
    http.get("/api/themes/:key/cases", () => HttpResponse.json(noCases)),
    http.get("/api/themes/:key/panels", () => HttpResponse.json(noPanels)),
    http.get("/api/themes/:key/precedents", () =>
      HttpResponse.json(noPrecedents)
    ),
    http.get("/api/themes/:key/rulings", () => HttpResponse.json(noRulings)),
    http.get("/api/themes/:key", ({ request }) => {
      requests.push(new URL(request.url))
      return HttpResponse.json(body)
    })
  )
  return requests
}

export function answerThemeNotFound() {
  server.use(
    http.get("/api/themes/:key", () =>
      HttpResponse.json(themeNotFoundProblem, {
        status: 404,
        headers: { "Content-Type": "application/problem+json" },
      })
    )
  )
}

export function answerThemeNetworkError() {
  server.use(http.get("/api/themes/:key", () => HttpResponse.error()))
}

export function answerThemeNever() {
  server.use(
    http.get("/api/themes/:key", async () => {
      await delay("infinite")
      return HttpResponse.json(themeDetail)
    })
  )
}
