import { z } from "zod"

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
