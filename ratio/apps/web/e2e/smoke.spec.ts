import { expect, test } from "@playwright/test"

const TERM = "cobranca de divida"

test("goes from the search to the detail of a theme and switches its tabs", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByRole("searchbox", { name: "Tema do caso" }).fill(TERM)
  await page.getByRole("button", { name: "Buscar" }).click()

  await expect(page).toHaveURL(/\/busca\?q=/)
  const themes = page.getByRole("list", { name: "Temas" }).getByRole("link")
  await expect(themes.first()).toBeVisible()
  const name = await themes.first().getByRole("heading").innerText()

  await themes.first().click()

  await expect(page).toHaveURL(/\/tema\/\d+/)
  await expect(
    page.getByRole("heading", { level: 1, name, exact: true })
  ).toBeVisible()

  const tabs = page.getByRole("tablist", { name: "Abas do tema" })
  const summary = tabs.getByRole("tab", { name: "Resumo" })
  const base = tabs.getByRole("tab", { name: "Base analítica" })
  await expect(summary).toHaveAttribute("aria-selected", "true")

  await base.click()

  await expect(page).toHaveURL(/aba=base/)
  await expect(base).toHaveAttribute("aria-selected", "true")
  await expect(page.getByRole("tabpanel")).toBeVisible()

  await summary.click()

  await expect(page).toHaveURL(/aba=resumo/)
  await expect(summary).toHaveAttribute("aria-selected", "true")
  await expect(page.getByRole("tabpanel")).toBeVisible()
})
