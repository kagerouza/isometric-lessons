import { motion } from 'motion/react'
import { toIso, type Point3 } from './projection'

interface IsoLinkProps {
  from: Point3
  to: Point3
  color: string
  dashed?: boolean
  /** Brighten the line (e.g. the path a render is travelling down). */
  active?: boolean
}

/**
 * A straight line between two world points, usually on the floor (z = 0): tree edges,
 * parent → child links. Draw links before the blocks they join so the blocks cover the ends.
 */
export function IsoLink({ from, to, color, dashed = false, active = false }: IsoLinkProps) {
  const a = toIso(from)
  const b = toIso(to)
  return (
    <motion.line
      x1={a.sx}
      y1={a.sy}
      x2={b.sx}
      y2={b.sy}
      stroke={color}
      strokeWidth={active ? 3 : 2}
      strokeDasharray={dashed ? '5 5' : undefined}
      strokeLinecap="round"
      initial={{ opacity: 0 }}
      animate={{ opacity: active ? 1 : 0.75 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      pointerEvents="none"
    />
  )
}
