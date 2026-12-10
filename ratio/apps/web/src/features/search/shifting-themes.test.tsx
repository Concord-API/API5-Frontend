import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { screen, within } from "@testing-library/react"
import { http, HttpResponse } from "msw"
import { describe, expect, it } from "vitest"
import { renderInRouter } from "../../test/render"
import { server } from "../../test/server"
import { noShiftingThemes, shiftingThemes } from "../../test/themes"
import { ShiftingThemes } from "./shifting-themes"

function answerShifts(body: Record<string, unknown>, status = 200) {
  server.use(
    http.get("/api/themes/shifts", () => HttpResponse.json(body, { status }))
  )
}

async function renderBlock() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  await renderInRouter(
    <QueryClientProvider client={queryClient}>
      <ShiftingThemes />
    </QueryClientProvider>
  )
}

function findBlock() {
  return screen.findByRole("region", { name: "Temas em mudança" })
}

describe("shifting themes block", () => {
  it("lists each shifting theme with its direction, both rates, n and years", async () => {
    answerShifts(shiftingThemes)
    await renderBlock()

    const items = within(await findBlock()).getAllByTestId("shifting-theme")

    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent("Cobrança indevida")
    expect(items[0]).toHaveTextContent("↑ Em alta")
    expect(items[0]).toHaveTextContent(
      "procedência 25% (n=40) em 2021–2024 → 63% (n=40) em 2025–2026"
    )
    expect(items[1]).toHaveTextContent("Juros abusivos")
    expect(items[1]).toHaveTextContent("↓ Em queda")
  })

  it("links each theme to its page", async () => {
    answerShifts(shiftingThemes)
    await renderBlock()

    const block = await findBlock()

    expect(
      within(block).getByRole("link", { name: "Cobrança indevida" })
    ).toHaveAttribute("href", "/tema/2")
  })

  it("cites the source and the extraction date of the cases", async () => {
    answerShifts(shiftingThemes)
    await renderBlock()

    const source = within(await findBlock()).getByTestId(
      "shifting-themes-source"
    )

    expect(source).toHaveTextContent("DataJud/CNJ")
    expect(source).toHaveTextContent("extração de 28.08.2026")
  })

  it("says why the block is empty when no theme shifted", async () => {
    answerShifts(noShiftingThemes)
    await renderBlock()

    const block = await findBlock()

    expect(within(block).queryAllByTestId("shifting-theme")).toHaveLength(0)
    expect(
      within(block).getByTestId("shifting-themes-empty")
    ).toHaveTextContent(
      "Nenhum tema mudou de forma significativa entre 2021–2024 e 2025–2026."
    )
  })

  it("shows nothing when the shifting themes fail to load", async () => {
    answerShifts({ title: "Erro" }, 500)
    await renderBlock()

    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(
      screen.queryByRole("region", { name: "Temas em mudança" })
    ).not.toBeInTheDocument()
  })
})
