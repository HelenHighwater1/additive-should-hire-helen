import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormId } from './types.ts'
import { FORMS_BY_ID } from './data/forms.ts'
import { normalize } from './lib/normalize.ts'
import { FormSelector } from './components/FormSelector.tsx'
import { SourceFormCard } from './components/SourceFormCard.tsx'
import { SchemaPanel } from './components/SchemaPanel.tsx'
import { ResidualPanel } from './components/ResidualPanel.tsx'
import { ConnectorLayer } from './components/ConnectorLayer.tsx'
import { EdgeCasePanel } from './components/EdgeCasePanel.tsx'
import { useConnectors, useIsDesktop } from './hooks/useConnectors.ts'
import type { EdgeCase } from './types.ts'
import { EDGE_CASES_BY_ID } from './data/edgeCases.ts'

const DEFAULT_SELECTION: FormId[] = ['fed-1065', 'fed-1041', 'ca-565']
const TILTS = [-0.35, 0.3, -0.2]
// Varied right margins so connector curves have room and the desk feels hand-placed.
const CARD_OFFSETS = ['lg:mr-10', 'lg:mr-2', 'lg:mr-16']

function App() {
  const [selected, setSelected] = useState<FormId[]>(DEFAULT_SELECTION)
  const [isNormalized, setIsNormalized] = useState(false)
  const [animateKey, setAnimateKey] = useState(0)
  const [sweeping, setSweeping] = useState(false)
  const [activeRecordIndex, setActiveRecordIndex] = useState(0)
  const [focusedPath, setFocusedPath] = useState<string | null>(null)
  const [focusedFieldId, setFocusedFieldId] = useState<string | null>(null)
  const [activeEdgeCaseId, setActiveEdgeCaseId] = useState<string | null>(null)
  const isDesktop = useIsDesktop()
  const schemaColumnRef = useRef<HTMLDivElement>(null)

  const selectedForms = selected
    .map((id) => FORMS_BY_ID.get(id))
    .filter((f) => f !== undefined)

  const result = useMemo(
    () => (isNormalized && selected.length > 0 ? normalize(selected) : null),
    [isNormalized, selected],
  )
  const records = result?.records ?? []
  const record = records[Math.min(activeRecordIndex, Math.max(records.length - 1, 0))] ?? null

  const connectors = useConnectors(result, isDesktop, [
    activeRecordIndex,
    focusedPath,
    focusedFieldId,
    animateKey,
    selected,
  ])

  // The convergence sweep runs once per normalize, then settles to a dim web.
  useEffect(() => {
    if (!sweeping || connectors.length === 0) return
    const total = connectors.length * 45 + 1100
    const t = setTimeout(() => setSweeping(false), total)
    return () => clearTimeout(t)
  }, [sweeping, connectors.length])

  const clearFocus = () => {
    setFocusedPath(null)
    setFocusedFieldId(null)
  }

  const toggleForm = (id: FormId) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id],
    )
    setIsNormalized(false)
    setSweeping(false)
    setActiveRecordIndex(0)
    setActiveEdgeCaseId(null)
    clearFocus()
  }

  const activateEdgeCase = (edgeCase: EdgeCase | null) => {
    clearFocus()
    if (!edgeCase) {
      setActiveEdgeCaseId(null)
      return
    }
    setActiveEdgeCaseId(edgeCase.id)
    setSelected(edgeCase.forms)
    setIsNormalized(true)
    setSweeping(false)
    setAnimateKey((k) => k + 1)
    const recs = normalize(edgeCase.forms).records
    const idx = recs.findIndex((r) => r.entityId === edgeCase.recordEntity)
    setActiveRecordIndex(idx >= 0 ? idx : 0)
  }

  const handleNormalize = () => {
    clearFocus()
    setActiveEdgeCaseId(null)
    if (isNormalized) {
      setIsNormalized(false)
      setSweeping(false)
      return
    }
    if (selected.length === 0) return
    setIsNormalized(true)
    setSweeping(true)
    setAnimateKey((k) => k + 1)
    // On mobile the schema panel is below the fold — bring it into view.
    if (!isDesktop) {
      requestAnimationFrame(() => {
        schemaColumnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
  }

  const handlePathFocus = (path: string | null) => {
    setFocusedPath(path)
    if (path !== null) setFocusedFieldId(null)
  }

  const handleFieldFocus = (fieldId: string | null) => {
    setFocusedFieldId(fieldId)
    if (fieldId !== null) setFocusedPath(null)
  }

  const activeEdgeCase = activeEdgeCaseId ? EDGE_CASES_BY_ID.get(activeEdgeCaseId) : undefined

  // Canonical path focused → spotlight every source field feeding it, across forms.
  const highlightedFieldIds = useMemo(() => {
    const ids = new Set<string>(activeEdgeCase?.fieldIds ?? [])
    if (focusedPath && result) {
      for (const c of result.contributionsByPath.get(focusedPath) ?? []) ids.add(c.fieldId)
    }
    return ids
  }, [focusedPath, result, activeEdgeCase])

  // Source field focused → spotlight the canonical paths it feeds.
  const pathsFromFocusedField = useMemo(() => {
    const paths = new Set<string>(activeEdgeCase?.targetPaths ?? [])
    if (focusedFieldId) {
      for (const form of selectedForms) {
        const field = form.fields.find((f) => f.id === focusedFieldId)
        if (field) {
          for (const m of field.mappings) paths.add(m.targetPath ?? '__residual__')
        }
      }
    }
    return paths
  }, [focusedFieldId, selectedForms, activeEdgeCase])

  const emphasizedConnectorIds = useMemo(() => {
    const ids = new Set<string>()
    for (const c of connectors) {
      if (focusedPath && c.targetPath === focusedPath) ids.add(c.id)
      if (focusedFieldId && c.fieldId === focusedFieldId) ids.add(c.id)
      if (activeEdgeCase?.fieldIds.includes(c.fieldId)) ids.add(c.id)
    }
    return ids
  }, [connectors, focusedPath, focusedFieldId, activeEdgeCase])

  return (
    <div className="flex min-h-dvh flex-col">
      {isDesktop && result && (
        <ConnectorLayer
          connectors={connectors}
          mode={sweeping ? 'sweep' : 'rest'}
          emphasizedIds={emphasizedConnectorIds}
          hasEmphasis={
            focusedPath !== null || focusedFieldId !== null || activeEdgeCase !== undefined
          }
        />
      )}

      <header className="border-b border-ink-700 px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 className="font-display text-2xl font-medium tracking-tight text-ink-100">
            K-1 Schema Normalizer
          </h1>
          <p className="text-sm text-ink-400">
            Many forms in. One schema out. Extraction is assumed — this visualizes
            normalization.
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-6 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FormSelector selected={selected} onToggle={toggleForm} />
          <button
            type="button"
            onClick={handleNormalize}
            disabled={selected.length === 0}
            className={`min-h-11 rounded-sm px-5 font-mono text-sm font-medium transition-colors ${
              isNormalized
                ? 'border border-ink-600 text-ink-300 hover:border-ink-400 hover:text-ink-100'
                : selected.length === 0
                  ? 'cursor-not-allowed bg-ink-700 text-ink-500'
                  : 'bg-ink-100 text-ink-950 hover:bg-white'
            }`}
          >
            {isNormalized ? 'Reset' : 'Normalize'}
          </button>
        </div>

        <EdgeCasePanel activeId={activeEdgeCaseId} onActivate={activateEdgeCase} />

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="flex items-center gap-1.5 text-[11px] text-ink-400">
            <span className="h-2.5 w-0.75 rounded-full bg-direct" /> direct 1:1
          </span>
          <span className="flex items-center gap-1.5 text-[11px] text-ink-400">
            <span className="h-2.5 w-0.75 rounded-full bg-transform" /> needs transform
          </span>
          <span className="flex items-center gap-1.5 text-[11px] text-ink-400">
            <span className="h-2.5 w-0.75 rounded-full bg-collision" /> collision / no slot
          </span>
          <span className="text-[11px] text-ink-500">
            Hover or tap any field to trace provenance both ways.
          </span>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,53%)_minmax(0,47%)] lg:gap-10">
          {/* Sources */}
          <div className="min-w-0 space-y-5">
            {selectedForms.length === 0 ? (
              <div className="rounded-md border border-dashed border-ink-600 px-6 py-14 text-center">
                <p className="font-display text-lg text-ink-300">No forms selected</p>
                <p className="mt-1 text-sm text-ink-500">
                  Pick up to three source forms above to compare their shapes.
                </p>
              </div>
            ) : (
              selectedForms.map((form, i) => (
                <div key={form.id} className={CARD_OFFSETS[i % CARD_OFFSETS.length]}>
                  <SourceFormCard
                    form={form}
                    tilt={TILTS[i % TILTS.length]}
                    highlightedFieldIds={highlightedFieldIds}
                    focusedFieldId={focusedFieldId}
                    onFieldFocus={handleFieldFocus}
                  />
                </div>
              ))
            )}
          </div>

          {/* Target */}
          <div
            ref={schemaColumnRef}
            className="min-w-0 scroll-mt-4 space-y-5 lg:sticky lg:top-6 lg:self-start"
          >
            <SchemaPanel
              result={result}
              record={record}
              records={records}
              activeRecordIndex={activeRecordIndex}
              onRecordChange={(i) => {
                setActiveRecordIndex(i)
                clearFocus()
              }}
              focusedPath={focusedPath}
              onPathFocus={handlePathFocus}
              pathsFromFocusedField={pathsFromFocusedField}
              animateKey={animateKey}
            />
            {result && (
              <ResidualPanel
                residuals={result.residuals}
                focusedFieldId={focusedFieldId}
                onFieldFocus={handleFieldFocus}
              />
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-ink-700 px-5 py-4 sm:px-8">
        <p className="mx-auto max-w-7xl text-xs leading-relaxed text-ink-500">
          Concept demo inspired by the normalization problem in pass-through tax document
          processing. Not affiliated with Additive or Thomson Reuters.
        </p>
      </footer>
    </div>
  )
}

export default App
