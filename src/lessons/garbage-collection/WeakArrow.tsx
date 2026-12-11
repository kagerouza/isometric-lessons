import { motion, useReducedMotion } from 'motion/react'
import { toIso, type Point3 } from '../../iso'

interface WeakArrowProps {
  from: Point3
  to: Point3
  color: string
  arc?: number
}

/**
 * A dashed version of IsoArrow for weak references. IsoArrow animates pathLength, which
 * takes over strokeDasharray, so this one fades in instead of drawing itself.
 * Local to this lesson; could become a `dashed` prop on IsoArrow.
 */
export function WeakArrow({ from, to, color, arc = 2 }: WeakArrowProps) {
  const reduce = useReducedMotion()
  const a = toIso(from)
  const b = toIso(to)
  const mid = toIso({
    x: (from.x + to.x) / 2,
    y: (from.y + to.y) / 2,
    z: ((from.z ?? 0) + (to.z ?? 0)) / 2 + arc,
  })
  const d = `M ${a.sx} ${a.sy} Q ${mid.sx} ${mid.sy} ${b.sx} ${b.sy}`
  const angle = (Math.atan2(b.sy - mid.sy, b.sx - mid.sx) * 180) / Math.PI
  const fade = { duration: reduce ? 0 : 0.35 }

  return (
    <motion.g pointerEvents="none" initial={{ opacity: 0 }} animate={{ opacity: 0.75 }} exit={{ opacity: 0 }} transition={fade}>
      <path d={d} fill="none" stroke={color} strokeWidth={1.75} strokeDasharray="5 4" strokeLinecap="round" />
      <polygon points="0,0 -8,-4 -8,4" fill={color} transform={`translate(${b.sx} ${b.sy}) rotate(${angle})`} />
    </motion.g>
  )
}
