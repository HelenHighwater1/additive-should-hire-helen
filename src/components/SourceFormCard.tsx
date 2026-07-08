import type { FormDefinition, SourceField } from '../types.ts'
import { ENTITIES } from '../data/entities.ts'
import { formatAmount } from '../lib/normalize.ts'
import { transformClass } from '../lib/transforms.ts'

const TICK_COLOR: Record<string, string> = {
  direct: 'bg-direct',
  transform: 'bg-transform',
  residual: 'bg-collision',
}

interface Props {
  form: FormDefinition
  /** Field ids to spotlight (from hovering a canonical field or edge case). */
  highlightedFieldIds: Set<string>
  /** Currently focused source field (tap/hover). */
  focusedFieldId: string | null
  onFieldFocus: (fieldId: string | null) => void
  /** Slight rotation offset per card for the paper-on-desk feel. */
  tilt?: number
  dimmed?: boolean
}

function fieldTickClass(field: SourceField): string {
  // Color by the "most interesting" mapping on the field.
  const classes = field.mappings.map((m) => transformClass(m.transform))
  if (classes.includes('residual')) return TICK_COLOR.residual
  if (classes.includes('transform')) return TICK_COLOR.transform
  return TICK_COLOR.direct
}

export function SourceFormCard({
  form,
  highlightedFieldIds,
  focusedFieldId,
  onFieldFocus,
  tilt = 0,
  dimmed = false,
}: Props) {
  const entity = ENTITIES[form.entityId]
  const hasHighlights = highlightedFieldIds.size > 0

  return (
    <article
      className={`rounded-sm bg-paper text-paper-ink shadow-[0_2px_14px_rgba(0,0,0,0.45)] transition-opacity duration-200 ${
        dimmed ? 'opacity-40' : ''
      }`}
      style={{ transform: tilt ? `rotate(${tilt}deg)` : undefined }}
      data-form-id={form.id}
    >
      <header className="border-b border-paper-line px-4 pt-3 pb-2">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-mono text-[13px] font-medium tracking-tight">{form.title}</h3>
          <span className="shrink-0 font-mono text-[10px] text-paper-faint">{entity.taxYear}</span>
        </div>
        <p className="mt-0.5 text-[11px] leading-snug text-paper-faint">{form.subtitle}</p>
        <p className="mt-1.5 font-mono text-[10px] text-paper-faint">
          {entity.name} · EIN {entity.ein}
        </p>
      </header>

      {form.columns && (
        <div className="flex items-center justify-end gap-4 border-b border-paper-line bg-paper-shade px-4 py-1">
          {form.columns.map((col) => (
            <span key={col} className="font-mono text-[9px] text-paper-faint">
              {col}
            </span>
          ))}
        </div>
      )}

      <ul>
        {form.fields.map((field) => {
          const isHighlighted = highlightedFieldIds.has(field.id)
          const isFocused = focusedFieldId === field.id
          const active = isHighlighted || isFocused
          return (
            <li key={field.id}>
              <button
                type="button"
                data-field-id={field.id}
                onClick={() => onFieldFocus(isFocused ? null : field.id)}
                onMouseEnter={() => onFieldFocus(field.id)}
                onMouseLeave={() => onFieldFocus(null)}
                className={`flex w-full items-center gap-2.5 border-b border-paper-line/60 px-4 py-1.5 text-left transition-colors duration-150 ${
                  active
                    ? 'bg-paper-shade'
                    : hasHighlights
                      ? 'opacity-45'
                      : 'hover:bg-paper-shade/60'
                }`}
              >
                <span className={`h-6 w-0.75 shrink-0 rounded-full ${fieldTickClass(field)}`} />
                <span className="w-16 shrink-0 font-mono text-[10px] leading-tight text-paper-faint">
                  {field.line}
                </span>
                <span className="min-w-0 flex-1 text-[11.5px] leading-tight">{field.label}</span>
                <span className="flex shrink-0 items-baseline gap-3 font-mono text-[11.5px] tabular-nums">
                  {field.display ? (
                    <span className="rounded-xs bg-transform/25 px-1 text-[10px] tracking-wide">
                      {field.display}
                    </span>
                  ) : (
                    field.amounts.map((a, i) => (
                      <span key={i} className={a.value < 0 ? 'text-collision-dim' : ''}>
                        {formatAmount(a.value, a.kind)}
                      </span>
                    ))
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <footer className="px-4 py-1.5">
        <span className="font-mono text-[9px] text-paper-faint">
          Line references: {form.source}
        </span>
      </footer>
    </article>
  )
}
