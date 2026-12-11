import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { themeShiftsQueryOptions } from "@/api/shift"
import { findUnavailable } from "@/api/unavailable"
import { ProvenanceSource } from "@/components/provenance"
import { ThemeShift } from "@/components/theme-shift"

export function ShiftingThemes() {
  const { data } = useQuery(themeShiftsQueryOptions())

  if (data === undefined) {
    return null
  }

  const empty = findUnavailable(data.unavailable, "themeShifts")
  const cases = data.provenance.sources.find(
    (source) => source.block === "cases"
  )

  return (
    <section
      aria-labelledby="shifting-themes-title"
      className="w-full max-w-[560px] border border-[#DCD6C9] bg-card px-5 py-4"
    >
      <h2
        id="shifting-themes-title"
        className="border-b border-foreground pb-2 font-sans text-[15px] font-bold text-foreground"
      >
        Temas em mudança
      </h2>
      {data.themes.length === 0 ? (
        <p
          data-testid="shifting-themes-empty"
          className="pt-3 font-sans text-[13px] text-muted-foreground"
        >
          {empty?.message}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-[#DCD6C9]">
          {data.themes.map((theme) => (
            <li
              key={theme.themeKey}
              data-testid="shifting-theme"
              className="flex flex-col gap-1.5 py-3"
            >
              <Link
                to="/tema/$key"
                params={{ key: theme.themeKey }}
                className="font-serif text-[17px] text-foreground hover:text-primary hover:underline"
              >
                {theme.name}
              </Link>
              <ThemeShift shift={theme.shift} />
            </li>
          ))}
        </ul>
      )}
      {cases !== undefined && (
        <p
          data-testid="shifting-themes-source"
          className="border-t border-[#DCD6C9] pt-2 font-mono text-[11px] text-muted-foreground"
        >
          Fonte: <ProvenanceSource source={cases} />
        </p>
      )}
    </section>
  )
}
