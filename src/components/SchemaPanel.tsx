import { Fragment } from 'react'
import type { Contribution, NormalizationResult, NormalizedRecord } from '../types.ts'
import { CANONICAL_FIELDS, SCHEMA_VERSION } from '../data/canonicalSchema.ts'
import { formatAmount } from '../lib/normalize.ts'
import { FORMS_BY_ID } from '../data/forms.ts'
import { TransformBadge } from './TransformBadge.tsx'

const VALUE_GROUPS = ['entity', 'partner', 'income', 'deductions'] as const

interface Props {
  result: NormalizationResult | null
  record: NormalizedRecord | null
  records: NormalizedRecord[]
  activeRecordIndex: number
  onRecordChange: (index: number) => void
  focusedPath: string | null
  onPathFocus: (path: string | null) => void
  /** Canonical paths fed by the currently focused source field. */
  pathsFromFocusedField: Set<string>
  /** Retriggers the staggered row entrance right after normalizing. */
  animateKey: number
}

function entityValue(record: NormalizedRecord, path: string): string | number | null {
  switch (path) {
    case 'entity.entity_type':
      return record.entity.entityType
    case 'entity.ein':
      return record.entity.ein
    case 'entity.name':
      return record.entity.name
    case 'entity.tax_year':
      return record.entity.taxYear
    case 'entity.jurisdiction':
      return record.jurisdictions.join(' + ')
    case 'partner.recipient_type':
      return record.entity.recipientType
    case 'partner.ownership_pct_start':
      return record.entity.ownershipPctStart ?? null
    case 'partner.ownership_pct_end':
      return record.entity.ownershipPctEnd ?? null
    default:
      return null
  }
}

function renderValue(value: string | number | null, path: string): React.ReactNode {
  if (value === null) return <span className="text-ink-500">null</span>
  if (typeof value === 'number') {
    const isPct = path.includes('ownership_pct')
    return (
      <span className="text-ink-100 tabular-nums">
        {isPct ? `${value.toFixed(1)}` : formatAmount(value)}
      </span>
    )
  }
  return <span className="text-direct">"{value}"</span>
}

function ProvenanceDetail({ contributions }: { contributions: Contribution[] }) {
  if (contributions.length === 0) return null
  return (
    <div className="mt-1 mb-1.5 ml-4 space-y-1 border-l border-ink-700 pl-3">
      {contributions.map((c, i) => {
        const form = FORMS_BY_ID.get(c.formId)
        return (
          <div key={i} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-mono text-[10px] text-ink-300">
              {form?.shortName} · {c.line}
            </span>
            <TransformBadge transform={c.transform} />
            {c.note && (
              <span className="w-full text-[10.5px] leading-snug text-ink-400">{c.note}</span>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function SchemaPanel({
  result,
  record,
  records,
  activeRecordIndex,
  onRecordChange,
  focusedPath,
  onPathFocus,
  pathsFromFocusedField,
  animateKey,
}: Props) {
  const contributionsFor = (path: string): Contribution[] => {
    if (!result || !record) return []
    const all = result.contributionsByPath.get(path) ?? []
    return all.filter((c) => FORMS_BY_ID.get(c.formId)?.entityId === record.entityId)
  }

  let rowIdx = 0
  const enterProps = () => {
    const delay = rowIdx++ * 45
    return { className: 'row-enter', style: { animationDelay: `${delay}ms` } }
  }

  const row = (opts: {
    path: string
    label: string
    value: React.ReactNode
    interactive?: boolean
    nullReason?: string
  }) => {
    const { path, label, value, interactive = true, nullReason } = opts
    const contributions = contributionsFor(path)
    const isFocused = focusedPath === path
    const isFedByField = pathsFromFocusedField.has(path)
    const enter = enterProps()
    return (
      <Fragment key={path}>
        <div {...enter}>
        <button
          type="button"
          data-target-path={path}
          disabled={!interactive}
          onClick={() => onPathFocus(isFocused ? null : path)}
          onMouseEnter={() => interactive && onPathFocus(path)}
          onMouseLeave={() => interactive && onPathFocus(null)}
          className={`flex w-full items-baseline gap-2 rounded-xs px-1.5 py-0.5 text-left font-mono text-[11.5px] leading-relaxed transition-colors duration-150 ${
            isFocused || isFedByField ? 'bg-ink-700/70' : interactive ? 'hover:bg-ink-800' : ''
          }`}
        >
          <span className="text-ink-300">{label}:</span>
          <span className="min-w-0 flex-1 truncate">
            {value}
            {nullReason && <span className="ml-1.5 text-[10px] text-collision">∅ reason</span>}
          </span>
          {contributions.length > 0 && (
            <span className="flex shrink-0 gap-1">
              {contributions.slice(0, 3).map((c, i) => (
                <TransformBadge key={i} transform={c.transform} />
              ))}
            </span>
          )}
        </button>
        {isFocused && nullReason && (
          <p className="mt-1 mb-1.5 ml-4 border-l border-collision-dim pl-3 text-[10.5px] leading-snug text-ink-300">
            {nullReason}
          </p>
        )}
        {isFocused && <ProvenanceDetail contributions={contributions} />}
        </div>
      </Fragment>
    )
  }

  return (
    <section className="rounded-md border border-ink-700 bg-ink-950/60">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-700 px-4 py-2.5">
        <h2 className="font-mono text-xs tracking-widest text-ink-400 uppercase">
          Canonical schema
        </h2>
        <span className="font-mono text-[10px] text-ink-500">v{SCHEMA_VERSION}</span>
      </header>

      {records.length > 1 && (
        <div className="flex gap-1 border-b border-ink-700 px-3 py-2">
          {records.map((r, i) => (
            <button
              key={r.entityId}
              type="button"
              onClick={() => onRecordChange(i)}
              className={`rounded-xs px-2 py-1 font-mono text-[10.5px] transition-colors ${
                i === activeRecordIndex
                  ? 'bg-ink-100 text-ink-950'
                  : 'text-ink-400 hover:text-ink-200'
              }`}
            >
              {r.entity.name}
            </button>
          ))}
        </div>
      )}

      <div className="overflow-x-auto px-3 py-3">
        {!record ? (
          <p className="px-1.5 py-6 text-center font-mono text-[11.5px] text-ink-500">
            Select at least one source form to fill the schema.
          </p>
        ) : (
          <div className="min-w-0" key={animateKey}>
            <p className="px-1.5 font-mono text-[11.5px] leading-relaxed">
              <span className="text-ink-300">schema_version:</span>{' '}
              <span className="text-direct">"{SCHEMA_VERSION}"</span>
            </p>

            {VALUE_GROUPS.map((group) => {
              const fields = CANONICAL_FIELDS.filter((f) => f.group === group)
              if (fields.length === 0) return null
              return (
                <div key={group} className="mt-1.5">
                  <p className="px-1.5 font-mono text-[11.5px] text-ink-200">{group} {'{'}</p>
                  <div className="ml-3 border-l border-ink-800 pl-1">
                    {fields.map((f) => {
                      const isEntityGroup = group === 'entity' || group === 'partner'
                      const raw = isEntityGroup
                        ? entityValue(record, f.path)
                        : (record.values[f.path] ?? null)
                      const nullReason =
                        raw === null ? record.nullReasons[f.path] : undefined
                      const value =
                        f.path === 'income.other_income'
                          ? raw === null
                            ? <span className="text-ink-500">[ ]</span>
                            : <span className="text-ink-100 tabular-nums">[ {formatAmount(raw as number)} ]</span>
                          : renderValue(raw, f.path)
                      return row({
                        path: f.path,
                        label: f.label,
                        value,
                        interactive: !isEntityGroup || contributionsFor(f.path).length > 0,
                        nullReason,
                      })
                    })}
                  </div>
                  <p className="px-1.5 font-mono text-[11.5px] text-ink-200">{'}'}</p>
                </div>
              )
            })}

            {/* state_adjustments */}
            <div className="mt-1.5">
              <p className="px-1.5 font-mono text-[11.5px] text-ink-200">
                state_adjustments [{record.stateAdjustments.length === 0 ? ' ]' : ''}
              </p>
              {record.stateAdjustments.length > 0 && (
                <>
                  <div className="ml-3 space-y-1.5 border-l border-ink-800 pl-1">
                    {record.stateAdjustments.map((sa, i) => (
                      <div key={i} {...enterProps()}>
                      <button
                        type="button"
                        data-adjustment-source={sa.sourceFieldId}
                        onClick={() =>
                          onPathFocus(focusedPath === 'state_adjustments' ? null : 'state_adjustments')
                        }
                        onMouseEnter={() => onPathFocus('state_adjustments')}
                        onMouseLeave={() => onPathFocus(null)}
                        className={`block w-full rounded-xs px-1.5 py-1 text-left font-mono text-[10.5px] leading-relaxed transition-colors ${
                          focusedPath === 'state_adjustments' || pathsFromFocusedField.has('state_adjustments')
                            ? 'bg-ink-700/70'
                            : 'hover:bg-ink-800'
                        }`}
                      >
                        <span className="text-transform">{sa.jurisdiction}</span>{' '}
                        <span className="text-ink-300">{sa.field}</span>
                        <br />
                        <span className="text-ink-400">
                          fed {formatAmount(sa.federalAmount)}
                          {sa.adjustment !== null && ` · adj ${formatAmount(sa.adjustment)}`}
                          {' · state '}
                          {formatAmount(sa.stateAmount)}
                        </span>
                        <br />
                        <span className="text-[10px] text-ink-500">{sa.reason}</span>
                      </button>
                      </div>
                    ))}
                  </div>
                  <p className="px-1.5 font-mono text-[11.5px] text-ink-200">]</p>
                </>
              )}
            </div>

            {/* footnotes */}
            <div className="mt-1.5">
              <p className="px-1.5 font-mono text-[11.5px] text-ink-200">
                footnotes [{record.footnotes.length === 0 ? ' ]' : ''}
              </p>
              {record.footnotes.length > 0 && (
                <>
                  <div className="ml-3 space-y-1.5 border-l border-ink-800 pl-1">
                    {record.footnotes.map((fn) => (
                      <div key={fn.id} {...enterProps()}>
                      <button
                        type="button"
                        data-footnote-source={fn.sourceFieldId}
                        onClick={() => onPathFocus(focusedPath === 'footnotes' ? null : 'footnotes')}
                        onMouseEnter={() => onPathFocus('footnotes')}
                        onMouseLeave={() => onPathFocus(null)}
                        className={`block w-full rounded-xs px-1.5 py-1 text-left font-mono text-[10.5px] leading-relaxed transition-colors ${
                          focusedPath === 'footnotes' || pathsFromFocusedField.has('footnotes')
                            ? 'bg-ink-700/70'
                            : 'hover:bg-ink-800'
                        }`}
                      >
                        <span className="text-transform">{fn.id}</span>{' '}
                        <span className="text-ink-200">{fn.topic}</span>
                        {fn.linkedFields.length > 0 && (
                          <>
                            <br />
                            <span className="text-[10px] text-ink-500">
                              linked: {fn.linkedFields.join(', ')}
                            </span>
                          </>
                        )}
                        <br />
                        <span className="text-[10px] leading-snug text-ink-400">{fn.text}</span>
                      </button>
                      </div>
                    ))}
                  </div>
                  <p className="px-1.5 font-mono text-[11.5px] text-ink-200">]</p>
                </>
              )}
            </div>

            {/* provenance summary */}
            <p className="mt-2 px-1.5 font-mono text-[10.5px] text-ink-500">
              provenance [ {record.provenance.length} entries — hover any field ]
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
