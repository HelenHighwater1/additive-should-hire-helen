import { useEffect, useMemo, useState } from 'react'

export const TOUR_SEEN_KEY = 'k1-tour-seen'

interface TourStep {
  id: string
  title: string
  body: string
  /** Element to spotlight; omit for a plain centered card. */
  targetSelector?: string
}

function buildSteps(isDesktop: boolean): TourStep[] {
  const steps: TourStep[] = [
    {
      id: 'welcome',
      title: 'Welcome, Additive team, to my demo app!',
      body: 'Most people assume the hard part of your problem is reading the PDF. This demo is about what happens after extraction - many differently-shaped K-1s collapsing into one clean, canonical schema. Let me give you a quick tour.',
    },
  ]
  if (!isDesktop) {
    steps.push({
      id: 'mobile',
      title: 'One heads-up: you’re on a small screen',
      body: 'The animated provenance web that connects source fields to the schema needs a wide viewport, so it’s hidden here. Everything else - the forms, the schema, and the hard cases - works great on your phone, but for the full experience, open this on a laptop.',
    })
  }
  steps.push(
    {
      id: 'sources',
      title: 'The source forms',
      body: 'Each card is a real form with real 2024 line references - a partnership K-1, a trust K-1, and California’s state equivalent. Notice they don’t agree on box numbers, terminology, or even what "Box 1" means.',
      targetSelector: '[data-tour="sources"]',
    },
    {
      id: 'schema',
      title: 'One canonical schema',
      body: isDesktop
        ? 'Everything converges into the versioned schema on the right. Hover any field to trace it back to the exact source form and line - for accounting-firm reviewers, auditability is the whole game.'
        : 'Everything converges into the versioned schema below the forms. Tap any field to trace it back to the exact source form and line - for accounting-firm reviewers, auditability is the whole game.',
      targetSelector: '[data-tour="schema"]',
    },
    {
      id: 'hardcases',
      title: 'The hard cases',
      body: 'These five buttons are where normalization gets genuinely difficult: box-number collisions, code collisions, structural absences, state fan-outs, and footnotes as first-class data. Each one spotlights the exact rows involved.',
      targetSelector: '[data-tour="hardcases"]',
    },
    {
      id: 'try',
      title: 'Try it out!',
      body: isDesktop
        ? 'Start with hard case 1 - "Same box number, different meaning" - and watch Box 1 route to two different places. Then hit "Replay merge" to watch the convergence sweep again.'
        : 'Start with hard case 1 - "Same box number, different meaning" - and watch Box 1 route to two different places. Then tap "Replay merge" to re-run the fill.',
    },
  )
  return steps
}

interface Rect {
  top: number
  left: number
  width: number
  height: number
}

interface Props {
  isDesktop: boolean
  onClose: () => void
}

export function Tour({ isDesktop, onClose }: Props) {
  const steps = useMemo(() => buildSteps(isDesktop), [isDesktop])
  const [stepIndex, setStepIndex] = useState(0)
  const step = steps[Math.min(stepIndex, steps.length - 1)]
  const [spotlight, setSpotlight] = useState<Rect | null>(null)

  // Measure (and keep measuring) the spotlighted element.
  useEffect(() => {
    if (!step.targetSelector) {
      setSpotlight(null)
      return
    }
    const el = document.querySelector(step.targetSelector)
    if (!el) {
      setSpotlight(null)
      return
    }
    el.scrollIntoView({ behavior: 'smooth', block: isDesktop ? 'nearest' : 'start' })
    const measure = () => {
      const r = el.getBoundingClientRect()
      setSpotlight({ top: r.top - 6, left: r.left - 6, width: r.width + 12, height: r.height + 12 })
    }
    measure()
    const t = setInterval(measure, 150) // tracks smooth-scroll settling
    window.addEventListener('resize', measure)
    return () => {
      clearInterval(t)
      window.removeEventListener('resize', measure)
    }
  }, [step, isDesktop])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' && stepIndex < steps.length - 1) setStepIndex(stepIndex + 1)
      if (e.key === 'ArrowLeft' && stepIndex > 0) setStepIndex(stepIndex - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stepIndex, steps.length, onClose])

  const isLast = stepIndex === steps.length - 1

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Demo tour">
      {/* Backdrop with spotlight cutout (huge box-shadow trick). */}
      {spotlight ? (
        <div
          className="pointer-events-none fixed rounded-md ring-2 ring-ink-100/80 transition-all duration-300"
          style={{
            top: spotlight.top,
            left: spotlight.left,
            width: spotlight.width,
            height: spotlight.height,
            boxShadow: '0 0 0 9999px rgba(12, 11, 10, 0.72)',
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-[rgba(12,11,10,0.72)]" />
      )}

      {/* Card */}
      <div className="fixed inset-x-0 top-1/2 flex -translate-y-1/2 justify-center px-4">
        <div className="w-full max-w-md rounded-md bg-paper p-5 text-paper-ink shadow-[0_8px_40px_rgba(0,0,0,0.6)] sm:p-6">
          {/* Progress segments */}
          <div className="flex gap-1.5">
            {steps.map((s, i) => (
              <span
                key={s.id}
                className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                  i <= stepIndex ? 'bg-direct' : 'bg-paper-line'
                }`}
              />
            ))}
          </div>

          <h2 className="mt-4 font-display text-xl font-medium tracking-tight">{step.title}</h2>
          <p className="mt-2 text-[13.5px] leading-relaxed text-paper-ink/80">{step.body}</p>

          <div className="mt-5 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="min-h-10 px-1 text-sm text-paper-faint transition-colors hover:text-paper-ink"
            >
              Skip
            </button>
            <div className="flex gap-2">
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setStepIndex(stepIndex - 1)}
                  className="min-h-10 rounded-sm border border-paper-line px-4 text-sm font-medium transition-colors hover:bg-paper-shade"
                >
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={() => (isLast ? onClose() : setStepIndex(stepIndex + 1))}
                className="min-h-10 rounded-sm bg-ink-900 px-4 text-sm font-medium text-ink-100 transition-colors hover:bg-ink-700"
              >
                {isLast ? 'Get started' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
