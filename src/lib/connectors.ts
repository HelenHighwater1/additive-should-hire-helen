import type { NormalizationResult } from '../types.ts'
import { transformClass, type TransformClass } from './transforms.ts'

export interface ConnectorDatum {
  id: string
  fieldId: string
  targetPath: string
  cls: TransformClass
  x1: number
  y1: number
  x2: number
  y2: number
  /** Stagger order for the draw animation (sorted by target y). */
  order: number
}

function sourceAnchor(fieldId: string): { x: number; y: number } | null {
  const el = document.querySelector(`[data-field-id="${fieldId}"]`)
  if (!el) return null
  const r = el.getBoundingClientRect()
  if (r.width === 0) return null
  return { x: r.right - 2, y: r.top + r.height / 2 }
}

function targetAnchor(path: string, fieldId: string): { x: number; y: number } | null {
  let el: Element | null = null
  if (path === '__residual__') {
    el = document.querySelector(`[data-residual-source="${fieldId}"]`)
  } else if (path === 'state_adjustments') {
    el =
      document.querySelector(`[data-adjustment-source="${fieldId}"]`) ??
      document.querySelector('[data-target-path="state_adjustments"]')
  } else if (path === 'footnotes') {
    el =
      document.querySelector(`[data-footnote-source="${fieldId}"]`) ??
      document.querySelector('[data-target-path="footnotes"]')
  } else {
    el = document.querySelector(`[data-target-path="${path}"]`)
  }
  if (!el) return null
  const r = el.getBoundingClientRect()
  if (r.width === 0) return null
  return { x: r.left + 2, y: r.top + r.height / 2 }
}

/** Measure viewport-space connector endpoints for every contribution. */
export function buildConnectors(result: NormalizationResult): ConnectorDatum[] {
  const out: ConnectorDatum[] = []
  for (const [path, contributions] of result.contributionsByPath) {
    for (const c of contributions) {
      const from = sourceAnchor(c.fieldId)
      const to = targetAnchor(path, c.fieldId)
      if (!from || !to) continue
      out.push({
        id: `${c.fieldId}→${path}`,
        fieldId: c.fieldId,
        targetPath: path,
        cls: transformClass(c.transform),
        x1: from.x,
        y1: from.y,
        x2: to.x,
        y2: to.y,
        order: 0,
      })
    }
  }
  out.sort((a, b) => a.y2 - b.y2 || a.y1 - b.y1)
  out.forEach((c, i) => (c.order = i))
  return out
}

export function connectorPath(c: ConnectorDatum): string {
  const dx = Math.min(Math.max((c.x2 - c.x1) / 2, 48), 170)
  return `M ${c.x1} ${c.y1} C ${c.x1 + dx} ${c.y1}, ${c.x2 - dx} ${c.y2}, ${c.x2} ${c.y2}`
}
