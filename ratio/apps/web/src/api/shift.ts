import { queryOptions } from "@tanstack/react-query"
import { z } from "zod"
import { getJson } from "./client"
import { provenanceSchema } from "./provenance"
import { unavailableBlockSchema } from "./unavailable"

export const shiftWindowSchema = z.object({
  startYear: z.number().int(),
  endYear: z.number().int(),
  upheld: z.number().int(),
  judged: z.number().int(),
  rate: z.number(),
})

export const themeShiftSchema = z.object({
  earlier: shiftWindowSchema,
  recent: shiftWindowSchema,
  direction: z.enum(["alta", "queda"]),
  rateDifference: z.number(),
  pValue: z.number(),
})

export type ShiftWindow = z.infer<typeof shiftWindowSchema>
export type ThemeShift = z.infer<typeof themeShiftSchema>

export const shiftingThemeSchema = z.object({
  themeKey: z.number().int(),
  name: z.string(),
  subjectArea: z.string().nullable(),
  shift: themeShiftSchema,
})

export const shiftingThemesSchema = z.object({
  total: z.number().int(),
  themes: z.array(shiftingThemeSchema),
  provenance: provenanceSchema,
  unavailable: z.array(unavailableBlockSchema),
})

export type ShiftingTheme = z.infer<typeof shiftingThemeSchema>
export type ShiftingThemes = z.infer<typeof shiftingThemesSchema>

export function fetchThemeShifts() {
  return getJson("/api/themes/shifts", shiftingThemesSchema)
}

export function themeShiftsQueryOptions() {
  return queryOptions({
    queryKey: ["themes", "shifts"],
    queryFn: fetchThemeShifts,
  })
}
