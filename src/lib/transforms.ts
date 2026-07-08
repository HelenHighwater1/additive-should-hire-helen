import type { TransformType } from '../types.ts'

export type TransformClass = 'direct' | 'transform' | 'residual'

/** Collapse the seven transform types into the three semantic accent colors. */
export function transformClass(t: TransformType): TransformClass {
  if (t === 'direct') return 'direct'
  if (t === 'residual') return 'residual'
  return 'transform'
}

export const TRANSFORM_BADGE: Record<TransformType, string> = {
  direct: '1:1',
  rename: 'rename',
  code_to_field: 'code\u2192field',
  state_overlay: 'fan-out',
  allocation: 'allocation',
  footnote_link: 'footnote',
  residual: 'residual',
}
