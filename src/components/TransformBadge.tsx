import type { TransformType } from '../types.ts'
import { TRANSFORM_BADGE, transformClass } from '../lib/transforms.ts'

const CLASS_STYLES: Record<string, string> = {
  direct: 'text-direct border-direct-dim',
  transform: 'text-transform border-transform-dim',
  residual: 'text-collision border-collision-dim',
}

export function TransformBadge({ transform }: { transform: TransformType }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-xs border px-1 py-px font-mono text-[10px] leading-tight ${CLASS_STYLES[transformClass(transform)]}`}
    >
      {TRANSFORM_BADGE[transform]}
    </span>
  )
}
