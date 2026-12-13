import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: HEAD on the
 * left, the branch files in .git/refs/heads in the middle, the commits on the right (newest at the back).
 *
 *   HEAD      x 0.3..3.5   y 5.4..8.4   one plate: the branch HEAD names, or a commit id when detached
 *   refs      x 4.1..7.7   y 2.8..7.0   one plate per branch file (name → id)
 *   commits   x 8.1..11.7  y 0.2..4.6   one plate per commit (id and message), up to four
 */
const COLS = 12
const ROWS = 9
const PADS = [
  { x: 0.3, y: 5.4, w: 3.2, d: 3, tone: 'micro' as ShadeName, label: 'HEAD' },
  { x: 4.1, y: 2.8, w: 3.6, d: 4.2, tone: 'micro' as ShadeName, label: 'refs/heads' },
  { x: 8.1, y: 0.2, w: 3.6, d: 4.4, tone: 'macro' as ShadeName, label: 'commits' },
]
const TONE: Record<Plate['state'], ShadeName> = {
  focus: 'stack',
  stored: 'macro',
  safe: 'micro',
  risk: 'webapi',
  idle: 'neutral',
}
const GAP = 0.95

export function Scene({ step }: { step: Step }) {
  const { cols } = step
  const at = (c: number, i: number) => ({ x: PADS[c].x + 0.2, y: PADS[c].y + 0.3 + i * GAP })
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={PADS.map(
        (p, c) => `${p.label}: ${cols[c].map((t) => `${t.label} (${t.state})`).join(', ') || 'empty'}`,
      ).join('. ')}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {PADS.map((p, c) => (
        <IsoPad
          key={p.label}
          x={p.x}
          y={p.y}
          w={p.w}
          d={p.d}
          tone={p.tone}
          label={p.label}
          active={cols[c].some((t) => t.state === 'focus')}
        />
      ))}

      {/* Back to front: right pad, middle, left. Alert rings first, under the plates. */}
      {[2, 1, 0].map((c) => (
        <g key={`col-${c}`}>
          {cols[c].map((t, i) =>
            t.alert ? (
              <IsoRing
                key={`ring-${t.id}`}
                cx={at(c, i).x + 1.6}
                cy={at(c, i).y + 0.4}
                r={0.9}
                spinning={false}
                tone="alert"
              />
            ) : null,
          )}
          <AnimatePresence mode="popLayout">
            {cols[c].map((t, i) => (
              <IsoBlock
                key={t.id}
                at={{ ...at(c, i), z: 0 }}
                w={3.2}
                d={0.8}
                h={t.state === 'idle' ? 0.12 : t.state === 'focus' ? 0.45 : 0.3}
                tone={TONE[t.state]}
                label={t.label}
                labelOn="top"
                active={t.state === 'focus'}
                enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
                exitTo={{ x: 0, y: 0, z: 1 }}
              />
            ))}
          </AnimatePresence>
        </g>
      ))}
    </svg>
  )
}
