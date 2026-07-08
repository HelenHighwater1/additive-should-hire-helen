import { useMemo, useState } from 'react'
import type { FormId } from './types.ts'
import { FORMS_BY_ID } from './data/forms.ts'
import { normalize } from './lib/normalize.ts'
import { FormSelector } from './components/FormSelector.tsx'
import { SourceFormCard } from './components/SourceFormCard.tsx'
import { SchemaPanel } from './components/SchemaPanel.tsx'
import { ResidualPanel } from './components/ResidualPanel.tsx'

const DEFAULT_SELECTION: FormId[] = ['fed-1065', 'fed-1041', 'ca-565']
const TILTS = [-0.35, 0.3, -0.2]

function App() {
  const [selected, setSelected] = useState<FormId[]>(DEFAULT_SELECTION)
  const [isNormalized, setIsNormalized] = useState(false)
  const [activeRecordIndex, setActiveRecordIndex] = useState(0)
  const [focusedPath, setFocusedPath] = useState<string | null>(null)
  const [focusedFieldId, setFocusedFieldId] = useState<string | null>(null)

  const selectedForms = selected
    .map((id) => FORMS_BY_ID.get(id))
    .filter((f) => f !== undefined)

  const result = useMemo(
    () => (isNormalized && selected.length > 0 ? normalize(selected) : null),
    [isNormalized, selected],
  )
  const records = result?.records ?? []
  const record = records[Math.min(activeRecordIndex, Math.max(records.length - 1, 0))] ?? null

  const toggleForm = (id: FormId) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id],
    )
    setIsNormalized(false)
    setFocusedPath(null)
    setFocusedFieldId(null)
    setActiveRecordIndex(0)
  }

  const handlePathFocus = (path: string | null) => {
    setFocusedPath(path)
    if (path !== null) setFocusedFieldId(null)
  }

  const handleFieldFocus = (fieldId: string | null) => {
    setFocusedFieldId(fieldId)
    if (fieldId !== null) setFocusedPath(null)
  }

  // Canonical path focused → spotlight every source field feeding it, across forms.
  const highlightedFieldIds = useMemo(() => {
    if (!focusedPath || !result) return new Set<string>()
    const ids = result.contributionsByPath.get(focusedPath)?.map((c) => c.fieldId) ?? []
    return new Set(ids)
  }, [focusedPath, result])

  // Source field focused → spotlight the canonical paths it feeds.
  const pathsFromFocusedField = useMemo(() => {
    if (!focusedFieldId) return new Set<string>()
    for (const form of selectedForms) {
      const field = form.fields.find((f) => f.id === focusedFieldId)
      if (field) {
        return new Set(
          field.mappings
            .map((m) => m.targetPath)
            .filter((p): p is string => p !== null),
        )
      }
    }
    return new Set<string>()
  }, [focusedFieldId, selectedForms])

  return (
    <div className="flex min-h-dvh flex-col">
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
            onClick={() => {
              if (isNormalized) {
                setIsNormalized(false)
              } else if (selected.length > 0) {
                setIsNormalized(true)
              }
              setFocusedPath(null)
              setFocusedFieldId(null)
            }}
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

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,54%)_minmax(0,46%)]">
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
                <SourceFormCard
                  key={form.id}
                  form={form}
                  tilt={TILTS[i % TILTS.length]}
                  highlightedFieldIds={highlightedFieldIds}
                  focusedFieldId={focusedFieldId}
                  onFieldFocus={handleFieldFocus}
                />
              ))
            )}
          </div>

          {/* Target */}
          <div className="min-w-0 space-y-5 lg:sticky lg:top-6 lg:self-start">
            <SchemaPanel
              result={result}
              record={record}
              records={records}
              activeRecordIndex={activeRecordIndex}
              onRecordChange={setActiveRecordIndex}
              focusedPath={focusedPath}
              onPathFocus={handlePathFocus}
              pathsFromFocusedField={pathsFromFocusedField}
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
