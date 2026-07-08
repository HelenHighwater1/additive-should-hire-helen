import type { EdgeCase } from '../types.ts'
import { EDGE_CASES } from '../data/edgeCases.ts'

interface Props {
  activeId: string | null
  onActivate: (edgeCase: EdgeCase | null) => void
}

/** The five hard cases — where the domain credibility lives. */
export function EdgeCasePanel({ activeId, onActivate }: Props) {
  const active = EDGE_CASES.find((e) => e.id === activeId) ?? null
  return (
    <section className="mt-5" data-tour="hardcases">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
        <h2 className="shrink-0 font-mono text-[11px] tracking-widest text-ink-400 uppercase">
          Hard cases
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {EDGE_CASES.map((ec, i) => {
            const isActive = ec.id === activeId
            return (
              <button
                key={ec.id}
                type="button"
                onClick={() => onActivate(isActive ? null : ec)}
                className={`min-h-9 rounded-sm border px-2.5 py-1 text-left text-[11.5px] leading-tight transition-colors ${
                  isActive
                    ? 'border-collision bg-collision/10 text-ink-100'
                    : 'border-ink-700 text-ink-300 hover:border-ink-500 hover:text-ink-100'
                }`}
              >
                <span className="mr-1.5 font-mono text-[10px] text-collision">{i + 1}</span>
                {ec.title}
              </button>
            )
          })}
        </div>
      </div>
      {active && (
        <p className="mt-2.5 max-w-3xl border-l-2 border-collision pl-3 text-[13px] leading-relaxed text-ink-200">
          {active.summary}
        </p>
      )}
    </section>
  )
}
