import type { FormId } from '../types.ts'
import { FORMS } from '../data/forms.ts'
import { JURISDICTION_LABEL } from '../lib/normalize.ts'

export const MAX_SELECTED = 3

interface Props {
  selected: FormId[]
  onToggle: (id: FormId) => void
}

export function FormSelector({ selected, onToggle }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {FORMS.map((form) => {
        const isSelected = selected.includes(form.id)
        const atCapacity = !isSelected && selected.length >= MAX_SELECTED
        return (
          <button
            key={form.id}
            type="button"
            onClick={() => onToggle(form.id)}
            disabled={atCapacity}
            aria-pressed={isSelected}
            className={`min-h-11 rounded-sm border px-3 py-1.5 text-left transition-colors duration-150 ${
              isSelected
                ? 'border-ink-200 bg-ink-100 text-ink-950'
                : atCapacity
                  ? 'cursor-not-allowed border-ink-700 text-ink-600'
                  : 'border-ink-600 text-ink-200 hover:border-ink-400 hover:text-ink-100'
            }`}
          >
            <span className="block font-mono text-xs font-medium">{form.shortName}</span>
            <span
              className={`block text-[11px] ${isSelected ? 'text-ink-600' : 'text-ink-500'}`}
            >
              {JURISDICTION_LABEL[form.jurisdiction]}
              {form.jurisdiction === 'US-FED' ? '' : ' state'}
            </span>
          </button>
        )
      })}
      <span className="px-1 font-mono text-[11px] text-ink-500">
        select up to 3 forms, or choose one of the &lsquo;hard cases&rsquo; below
      </span>
    </div>
  )
}
