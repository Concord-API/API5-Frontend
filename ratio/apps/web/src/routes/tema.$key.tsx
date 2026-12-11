import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { z } from "zod"
import { themeDetailQueryOptions } from "@/api/themes"
import { ProvenanceFooter } from "@/components/provenance-footer"
import { ScopeStatement } from "@/components/scope-statement"
import { DoctrineBlock } from "@/features/theme/doctrine-block"
import { CourtAlignmentList } from "@/features/theme/court-alignment-list"
import { CaseSampleBlock } from "@/features/theme/case-sample-block"
import { CopyCitationButton } from "@/features/theme/copy-citation-button"
import { CourtBehaviourTable } from "@/features/theme/court-behaviour-table"
import { PanelBlock } from "@/features/theme/panel-block"
import { PrecedentBlock } from "@/features/theme/precedent-block"
import { RulingTable } from "@/features/theme/ruling-table"
import { ThemeArticle } from "@/features/theme/theme-article"
import { ThemeBackLink } from "@/features/theme/theme-back-link"
import { ThemeFrame } from "@/features/theme/theme-frame"
import { ThemeHeader } from "@/features/theme/theme-header"
import { ThemeError, ThemePending } from "@/features/theme/theme-states"
import { THEME_TABS, type ThemeTab } from "@/features/theme/theme-tab"
import { ThemeTabs } from "@/features/theme/theme-tabs"
import { YearlyAlignmentBars } from "@/features/theme/yearly-alignment-bars"

const keySchema = z.coerce.number().int().positive()

const searchSchema = z.object({
  aba: z.enum(THEME_TABS).default("resumo").catch("resumo"),
})

export const Route = createFileRoute("/tema/$key")({
  validateSearch: searchSchema,
  params: {
    parse: ({ key }) => ({ key: keySchema.parse(key) }),
    stringify: ({ key }) => ({ key: String(key) }),
  },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(themeDetailQueryOptions(params.key)),
  pendingComponent: ThemePending,
  errorComponent: ThemeError,
  component: Theme,
})

function Theme() {
  const { key } = Route.useParams()
  const { aba } = Route.useSearch()
  const navigate = Route.useNavigate()
  const { data } = useSuspenseQuery(themeDetailQueryOptions(key))

  function changeTab(tab: ThemeTab) {
    void navigate({
      search: { aba: tab },
      state: (previous) => previous,
      resetScroll: false,
    })
  }

  return (
    <ThemeFrame actions={<CopyCitationButton citation={data.citation} />}>
      <ThemeBackLink />
      <ThemeHeader theme={data} />
      <ThemeTabs
        active={aba}
        onChange={changeTab}
        resumo={
          <>
            <div
              data-testid="resumo-grid"
              className="grid gap-10 lg:grid-cols-[minmax(0,690px)_250px] lg:items-start"
            >
              <div className="min-w-0">
                <PrecedentBlock themeKey={data.themeKey} />
                <ThemeArticle
                  summary={data.summary}
                  outcomeBreakdown={data.outcomeBreakdown}
                  partialTreatment={data.partialTreatment}
                  provenance={data.provenance}
                  unavailable={data.unavailable}
                />
              </div>
              <aside className="lg:sticky lg:top-6 lg:mt-10">
                <YearlyAlignmentBars
                  alignments={data.yearlyAlignments}
                  trend={data.yearlyTrend}
                  precedentSplit={data.precedentSplit}
                  unavailable={data.unavailable}
                />
              </aside>
            </div>
            <CourtAlignmentList alignments={data.courtAlignments ?? []} />
          </>
        }
        base={
          <>
            <CourtBehaviourTable alignments={data.courtAlignments ?? []} />
            <PanelBlock themeKey={data.themeKey} />
            <DoctrineBlock
              doctrine={data.relatedDoctrine}
              unavailable={data.unavailable}
            />
            <RulingTable
              themeKey={data.themeKey}
              courtCodes={data.scope.courts.map((court) => court.code)}
            />
            <CaseSampleBlock themeKey={data.themeKey} />
          </>
        }
      />
      <ProvenanceFooter provenance={data.provenance} />
      <ScopeStatement scope={data.scope} className="mt-2" />
    </ThemeFrame>
  )
}
