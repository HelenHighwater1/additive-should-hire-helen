import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import type { NormalizationResult } from '../types.ts'
import { buildConnectors, type ConnectorDatum } from '../lib/connectors.ts'

export function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(
    () => window.matchMedia('(min-width: 1024px)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return isDesktop
}

/**
 * Measures connector endpoints from the live DOM whenever the layout can have
 * changed: normalize, record tab switch, provenance expansion, scroll, resize.
 */
export function useConnectors(
  result: NormalizationResult | null,
  enabled: boolean,
  layoutDeps: unknown[],
): ConnectorDatum[] {
  const [connectors, setConnectors] = useState<ConnectorDatum[]>([])

  const measure = useCallback(() => {
    if (!result || !enabled) {
      setConnectors([])
      return
    }
    setConnectors(buildConnectors(result))
  }, [result, enabled])

  // Re-measure synchronously after renders that change layout.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(measure, [measure, ...layoutDeps])

  useEffect(() => {
    if (!enabled) return
    let raf = 0
    const schedule = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(measure)
    }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('orientationchange', schedule)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('orientationchange', schedule)
    }
  }, [measure, enabled])

  return connectors
}
