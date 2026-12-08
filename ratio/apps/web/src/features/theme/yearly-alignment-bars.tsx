import { Fragment } from "react"
import type { PrecedentSplit, YearlyAlignment, YearlyTrend } from "@/api/themes"
import { findUnavailable, type UnavailableBlock } from "@/api/unavailable"
import { formatDate, formatNumber, formatPercent } from "@/lib/format"
import { plainOutcome } from "@/lib/plain-outcome"

type YearlyAlignmentBarsProps = {
  alignments: YearlyAlignment[]
  trend: YearlyTrend | null
  precedentSplit?: PrecedentSplit | null
  unavailable?: UnavailableBlock[]
}

function beforeAndAfter(split: PrecedentSplit): string | null {
  const { before, after, precedent } = split
  if (before.rate === null || after.rate === null) {
    return null
  }
  return `Dos processos do tema decididos antes de ${formatDate(precedent.judgedAt)}, ${formatPercent(before.rate)} foram procedentes (n=${formatNumber(before.judged)}); depois, ${formatPercent(after.rate)} (n=${formatNumber(after.judged)}). Isso mostra a ordem no tempo, não a causa.`
}

function PrecedentMarker({ split }: Readonly<{ split: PrecedentSplit }>) {
  const { precedent } = split

  return (
    <li
      data-testid="yearly-alignment-precedent"
      className="flex items-center gap-2 font-sans text-[13px] text-foreground"
    >
      <span className="h-px flex-1 bg-foreground" aria-hidden="true" />
      <a
        href={precedent.link}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-2 hover:text-[#7B0D14]"
      >
        {`${precedent.kind} ${precedent.number} do STJ julgado em ${formatDate(precedent.judgedAt)}`}
      </a>
      <span className="h-px flex-1 bg-foreground" aria-hidden="true" />
    </li>
  )
}

export function YearlyAlignmentBars({
  alignments,
  trend,
  precedentSplit = null,
  unavailable = [],
}: YearlyAlignmentBarsProps) {
  const computedAlignments = alignments.filter(
    (alignment): alignment is YearlyAlignment & { percentage: number } =>
      alignment.percentage !== null
  )

  if (computedAlignments.length === 0) {
    return null
  }

  const labels = new Set(
    computedAlignments.map((alignment) => plainOutcome(alignment.polarityLabel))
  )
  const sharedLabel = labels.size === 1 ? [...labels][0] : null

  const latestYear = Math.max(
    ...computedAlignments.map((alignment) => alignment.year)
  )

  const newestFirst = [...computedAlignments].reverse()
  const judgedYear =
    precedentSplit === null
      ? null
      : Number(precedentSplit.precedent.judgedAt.slice(0, 4))
  const markerIndex =
    judgedYear === null
      ? -1
      : newestFirst.findIndex((alignment) => alignment.year <= judgedYear)
  const sentence =
    precedentSplit === null ? null : beforeAndAfter(precedentSplit)
  const missingSplit =
    precedentSplit === null
      ? findUnavailable(unavailable, "precedentSplit")
      : undefined

  const markerPosition = markerIndex === -1 ? newestFirst.length : markerIndex

  return (
    <section
      aria-labelledby="yearly-alignment-title"
      className="border border-[#DCD6C9] bg-card px-5 py-4"
    >
      <h2
        id="yearly-alignment-title"
        className="border-b border-foreground pb-2 font-sans text-[15px] font-bold text-foreground"
      >
        Alinhamento por ano
      </h2>
      {trend && computedAlignments.length > 1 ? (
        <p
          data-testid="yearly-alignment-trend"
          className="pt-3 font-sans text-[13px] text-muted-foreground"
        >
          {formatPercent(trend.fromPercentage)} →{" "}
          {formatPercent(trend.toPercentage)} na direção predominante
        </p>
      ) : null}
      {sharedLabel !== null && (
        <p className="pt-2 font-sans text-[13px] text-muted-foreground">
          {sharedLabel}
        </p>
      )}
      <div
        role="region"
        tabIndex={0}
        aria-label="Anos do alinhamento, role para ver todos"
        className="mt-3 max-h-[320px] overflow-y-auto pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <ul className="flex flex-col gap-3">
          {newestFirst.map((alignment, index) => (
            <Fragment key={alignment.year}>
              {precedentSplit !== null && index === markerPosition && (
                <PrecedentMarker split={precedentSplit} />
              )}
              <li
                data-testid="yearly-alignment-row"
                data-latest={alignment.year === latestYear ? "true" : undefined}
                className={`flex flex-col gap-1 ${
                  alignment.year === latestYear
                    ? "border-l-4 border-[#7B0D14] pl-3"
                    : ""
                }`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span
                    className={`font-mono text-xs text-foreground ${
                      alignment.year === latestYear ? "font-bold" : ""
                    }`}
                  >
                    {alignment.year}
                  </span>
                  <span className="font-mono text-xs text-foreground">
                    {formatPercent(alignment.percentage)}
                    {` · n ${formatNumber(alignment.n)}`}
                  </span>
                </div>
                <div className="h-2 bg-[#E4CFCF]" aria-hidden="true">
                  <div
                    className="h-full bg-[#7B0D14]"
                    style={{ width: `${alignment.percentage * 100}%` }}
                  />
                </div>
                {sharedLabel === null && (
                  <span className="font-sans text-[13px] text-muted-foreground">
                    {plainOutcome(alignment.polarityLabel)}
                  </span>
                )}
              </li>
            </Fragment>
          ))}
          {precedentSplit !== null && markerPosition === newestFirst.length && (
            <PrecedentMarker split={precedentSplit} />
          )}
        </ul>
      </div>
      {sentence !== null && (
        <p
          data-testid="yearly-alignment-before-after"
          className="mt-3 border-t border-[#DCD6C9] pt-3 font-sans text-[13px] text-foreground"
        >
          {sentence}
        </p>
      )}
      {missingSplit !== undefined && (
        <p
          data-testid="yearly-alignment-precedent-unavailable"
          className="mt-3 border-t border-[#DCD6C9] pt-3 font-sans text-[13px] text-muted-foreground"
        >
          {missingSplit.message}
        </p>
      )}
    </section>
  )
}
