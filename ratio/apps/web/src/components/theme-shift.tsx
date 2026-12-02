import type { ShiftWindow, ThemeShift as ThemeShiftData } from "@/api/shift"
import { formatNumber, formatWholePercent } from "@/lib/format"

type ThemeShiftProps = {
  shift: ThemeShiftData
}

function windowYears(window: ShiftWindow): string {
  return `${window.startYear}–${window.endYear}`
}

function windowRate(window: ShiftWindow): string {
  return `${formatWholePercent(window.rate)} (n=${formatNumber(window.judged)})`
}

export function ThemeShift({ shift }: ThemeShiftProps) {
  const rising = shift.direction === "alta"
  const { earlier, recent } = shift
  const sentence = `A procedência ${rising ? "subiu" : "caiu"} de ${windowRate(earlier)} em ${windowYears(earlier)} para ${windowRate(recent)} em ${windowYears(recent)}`

  return (
    <p
      data-testid="theme-shift"
      className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-muted-foreground"
    >
      <span className="sr-only">{sentence}</span>
      <span
        data-testid="theme-shift-direction"
        aria-hidden="true"
        className="rounded-[2px] border border-primary px-2 py-[3px] text-[10px] font-semibold tracking-[0.12em] text-primary uppercase"
      >
        {rising ? "↑ Em alta" : "↓ Em queda"}
      </span>
      <span data-testid="theme-shift-rates" aria-hidden="true">
        {`procedência ${windowRate(earlier)} em ${windowYears(earlier)} → ${windowRate(recent)} em ${windowYears(recent)}`}
      </span>
    </p>
  )
}
