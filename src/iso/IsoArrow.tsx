import { motion, useReducedMotionConfig } from 'motion/react'
import { toIso, type Point3 } from './projection'

interface IsoArrowProps {
  from: Point3
  to: Point3
  color: string
  /** Lift of the arc's midpoint, in z units. */
  arc?: number
}

/** A curved arrow between two world points that draws itself in. */
export function IsoArrow({ from, to, color, arc = 2 }: IsoArrowProps) {
  // Respects MotionConfig: the app's 'user' setting, and 'always' in the player's hidden crop probe.
  const reduce = useReducedMotionConfig()
  const a = toIso(from)
  const b = toIso(to)
  const mid = toIso({
    x: (from.x + to.x) / 2,
    y: (from.y + to.y) / 2,
    z: ((from.z ?? 0) + (to.z ?? 0)) / 2 + arc,
  })
  const d = `M ${a.sx} ${a.sy} Q ${mid.sx} ${mid.sy} ${b.sx} ${b.sy}`
  const angle = (Math.atan2(b.sy - mid.sy, b.sx - mid.sx) * 180) / Math.PI

  return (
    <g pointerEvents="none">
      <motion.path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeDasharray="1 0"
        initial={{ pathLength: reduce ? 1 : 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.9 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.polygon
        points="0,0 -9,-4.5 -9,4.5"
        fill={color}
        transform={`translate(${b.sx} ${b.sy}) rotate(${angle})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.9 }}
        exit={{ opacity: 0 }}
        transition={{ delay: reduce ? 0 : 0.4, duration: 0.15 }}
      />
    </g>
  )
}
