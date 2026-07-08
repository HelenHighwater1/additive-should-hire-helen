import type { ResidualItem } from '../types.ts'
import { FORMS_BY_ID } from '../data/forms.ts'

interface Props {
  residuals: ResidualItem[]
  focusedFieldId: string | null
  onFieldFocus: (fieldId: string | null) => void
}

/** Source fields with no canonical slot — retained, never dropped. */
export function ResidualPanel({ residuals, focusedFieldId, onFieldFocus }: Props) {
  if (residuals.length === 0) return null
  return (
    <section className="rounded-md border border-collision-dim/60 bg-ink-950/40">
      <header className="border-b border-collision-dim/60 px-4 py-2">
        <h2 className="font-mono text-xs tracking-widest text-collision uppercase">
          Residual bucket
        </h2>
        <p className="mt-0.5 text-[11px] text-ink-400">
          No canonical slot exists — kept with source reference instead of silently dropped.
        </p>
      </header>
      <ul className="px-2 py-1.5">
        {residuals.map((r) => {
          const form = FORMS_BY_ID.get(r.formId)
          const isFocused = focusedFieldId === r.sourceFieldId
          return (
            <li key={r.sourceFieldId}>
              <button
                type="button"
                data-residual-source={r.sourceFieldId}
                onClick={() => onFieldFocus(isFocused ? null : r.sourceFieldId)}
                onMouseEnter={() => onFieldFocus(r.sourceFieldId)}
                onMouseLeave={() => onFieldFocus(null)}
                className={`flex w-full flex-wrap items-baseline gap-x-2 rounded-xs px-2 py-1 text-left transition-colors ${
                  isFocused ? 'bg-ink-700/70' : 'hover:bg-ink-800'
                }`}
              >
                <span className="font-mono text-[10.5px] text-ink-300">
                  {form?.shortName} · {r.line}
                </span>
                <span className="text-[11px] text-ink-200">{r.label}</span>
                <span className="ml-auto font-mono text-[11px] text-ink-100 tabular-nums">
                  {r.display}
                </span>
                {r.note && isFocused && (
                  <span className="w-full text-[10.5px] leading-snug text-ink-400">{r.note}</span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
