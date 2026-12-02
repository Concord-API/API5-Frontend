import type { ThemeShift as ThemeShiftData } from "@/api/shift"

type ThemeShiftProps = {
  shift: ThemeShiftData
}

export function ThemeShift({ shift }: ThemeShiftProps) {
  return shift.direction === "alta" ? null : null
}
