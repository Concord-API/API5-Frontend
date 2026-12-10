import { http, HttpResponse } from "msw"
import { describe, expect, it } from "vitest"
import { z } from "zod"
import { server } from "../test/server"
import { noShiftingThemes, shiftingThemes } from "../test/themes"
import { fetchThemeShifts } from "./shift"

function respondWithShifts(body: Record<string, unknown>) {
  let requested: URL | undefined
  server.use(
    http.get("/api/themes/shifts", ({ request }) => {
      requested = new URL(request.url)
      return HttpResponse.json(body)
    })
  )
  return () => requested
}

describe("fetchThemeShifts", () => {
  it("requests the shifting themes and accepts the contract", async () => {
    const requested = respondWithShifts(shiftingThemes)

    const shifts = await fetchThemeShifts()

    expect(requested()?.pathname).toBe("/api/themes/shifts")
    expect(shifts).toEqual(shiftingThemes)
  })

  it("accepts the empty list with the reason it is empty", async () => {
    respondWithShifts(noShiftingThemes)

    const shifts = await fetchThemeShifts()

    expect(shifts.themes).toEqual([])
    expect(shifts.unavailable[0].block).toBe("themeShifts")
  })

  it("breaks on the parse when a theme comes without its shift", async () => {
    respondWithShifts({
      ...shiftingThemes,
      themes: [{ ...shiftingThemes.themes[0], shift: undefined }],
    })

    await expect(fetchThemeShifts()).rejects.toBeInstanceOf(z.ZodError)
  })

  it("breaks on the parse when the provenance is missing", async () => {
    respondWithShifts({ ...shiftingThemes, provenance: undefined })

    await expect(fetchThemeShifts()).rejects.toBeInstanceOf(z.ZodError)
  })
})
