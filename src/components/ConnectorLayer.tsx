import { motion, useReducedMotion } from 'framer-motion'
import type { ConnectorDatum } from '../lib/connectors.ts'
import { connectorPath } from '../lib/connectors.ts'

const STROKE: Record<string, string> = {
  direct: 'var(--color-direct)',
  transform: 'var(--color-transform)',
  residual: 'var(--color-collision)',
}

interface Props {
  connectors: ConnectorDatum[]
  /** 'sweep' draws the staggered convergence; 'rest' shows the dimmed web. */
  mode: 'sweep' | 'rest'
  /** Connector ids to emphasize (hover provenance). */
  emphasizedIds: Set<string>
  hasEmphasis: boolean
}

/** Fixed viewport-space SVG overlay; anchors are measured from the live DOM. */
export function ConnectorLayer({ connectors, mode, emphasizedIds, hasEmphasis }: Props) {
  const reducedMotion = useReducedMotion()

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    >
      {connectors.map((c) => {
        const emphasized = emphasizedIds.has(c.id)
        // Always present: the web never disappears, focus just rebalances it.
        const restOpacity = hasEmphasis ? (emphasized ? 0.95 : 0.08) : 0.24
        const opacity = mode === 'sweep' ? 0.85 : restOpacity
        return (
          <g key={c.id}>
            <motion.path
              d={connectorPath(c)}
              fill="none"
              stroke={STROKE[c.cls]}
              strokeWidth={emphasized ? 2 : 1}
              initial={
                reducedMotion || mode === 'rest'
                  ? { pathLength: 1, opacity }
                  : { pathLength: 0, opacity: 0.9 }
              }
              animate={{ pathLength: 1, opacity }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : mode === 'sweep'
                    ? { pathLength: { duration: 0.55, delay: c.order * 0.045, ease: 'easeOut' }, opacity: { duration: 0.2, delay: c.order * 0.045 } }
                    : { duration: 0.25 }
              }
            />
            <motion.circle
              cx={c.x2}
              cy={c.y2}
              r={emphasized ? 2.5 : 1.8}
              fill={STROKE[c.cls]}
              initial={{ opacity: 0 }}
              animate={{ opacity: mode === 'sweep' ? 0.9 : restOpacity }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.2, delay: mode === 'sweep' ? c.order * 0.045 + 0.45 : 0 }
              }
            />
          </g>
        )
      })}
    </svg>
  )
}
