import { useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useT } from '../i18n'
import { ui } from '../i18n/ui'
import { IsoBlock, IsoGrid, IsoRing, depth, viewBoxFor, type ShadeName } from '../iso'

/** Slots around a 9×9 floor that blocks circulate through, like tasks around a loop. */
const PATH = [
  { x: 0.5, y: 6.5 },
  { x: 2.5, y: 6.5 },
  { x: 4.5, y: 6.5 },
  { x: 6.5, y: 6.5 },
  { x: 6.5, y: 4.5 },
  { x: 6.5, y: 2.5 },
  { x: 6.5, y: 0.5 },
  { x: 4.5, y: 0.5 },
  { x: 2.5, y: 0.5 },
  { x: 0.5, y: 0.5 },
  { x: 0.5, y: 2.5 },
  { x: 0.5, y: 4.5 },
]

const BLOCKS: { id: string; tone: ShadeName; label: string; start: number }[] = [
  { id: 'a', tone: 'stack', label: 'main()', start: 0 },
  { id: 'b', tone: 'micro', label: '.then', start: 2 },
  { id: 'c', tone: 'macro', label: 'timeout', start: 5 },
  { id: 'd', tone: 'webapi', label: 'fetch', start: 7 },
  { id: 'e', tone: 'micro', label: 'await', start: 9 },
]

export function HeroScene() {
  const reduce = useReducedMotion()
  const [tick, setTick] = useState(0)
  const t = useT()

  useEffect(() => {
    if (reduce) return
    const t = window.setInterval(() => setTick((n) => n + 1), 1400)
    return () => window.clearInterval(t)
  }, [reduce])

  const placed = BLOCKS.map((b) => ({ ...b, at: PATH[(b.start + tick) % PATH.length] })).sort(
    (p, q) => depth(p.at) - depth(q.at),
  )

  return (
    <svg viewBox={viewBoxFor(9, 9, 2.5)} className="h-auto w-full" role="img" aria-label={t(ui.heroSceneLabel)}>
      <IsoGrid cols={9} rows={9} />
      <IsoRing cx={4.5} cy={4.5} r={1.4} spinning={!reduce} />
      {placed.map((b) => (
        <IsoBlock key={b.id} at={{ ...b.at, z: 0 }} w={2} d={2} h={0.7} tone={b.tone} label={b.label} />
      ))}
    </svg>
  )
}
