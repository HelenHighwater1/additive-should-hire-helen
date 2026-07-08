function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-ink-700 px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 className="font-display text-2xl font-medium tracking-tight text-ink-100">
            K-1 Schema Normalizer
          </h1>
          <p className="text-sm text-ink-400">
            Many forms in. One schema out. Extraction is assumed — this
            visualizes normalization.
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8">
        {/* Placeholder shell — panels arrive in phase 3 */}
        <div className="grid gap-6 lg:grid-cols-[1fr_auto_1fr]">
          <section className="rounded-md border border-ink-700 bg-ink-800 p-6">
            <h2 className="font-mono text-xs uppercase tracking-widest text-ink-400">
              Source forms
            </h2>
            <p className="mt-3 font-display text-lg text-ink-200">
              Heterogeneous inputs
            </p>
          </section>

          <div className="hidden items-center lg:flex">
            <span className="font-mono text-ink-500">&rarr;</span>
          </div>

          <section className="rounded-md border border-ink-700 bg-ink-800 p-6">
            <h2 className="font-mono text-xs uppercase tracking-widest text-ink-400">
              Canonical schema
            </h2>
            <p className="mt-3 font-display text-lg text-ink-200">
              One normalized shape
            </p>
          </section>
        </div>
      </main>

      <footer className="border-t border-ink-700 px-5 py-4 sm:px-8">
        <p className="mx-auto max-w-6xl text-xs leading-relaxed text-ink-500">
          Concept demo inspired by the normalization problem in pass-through
          tax document processing. Not affiliated with Additive or Thomson
          Reuters.
        </p>
      </footer>
    </div>
  )
}

export default App
