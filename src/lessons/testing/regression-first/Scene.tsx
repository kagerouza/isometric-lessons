import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the code under
 * test on the left, the test being stepped through in the middle, the runner's report on the right.
 *
 *   code     x 0.3..3.5   y 5.4..8.4   state or bugs, one plate per row
 *   test     x 4.1..7.7   y 2.8..7.0   the test's pieces, back to front
 *   runner   x 8.1..11.7  y 0.2..4.6   one plate per result
 * Alert rings are drawn before the plates so they never cover a label.
 */
const COLS = 12
const ROWS = 9
const PADS = [
  { x: 0.3, y: 5.4, w: 3.2, d: 3, tone: 'webapi' as const, gap: 0.95, pw: 2.8 },
  { x: 4.1, y: 2.8, w: 3.6, d: 4.2, tone: 'stack' as const, gap: 1.0, pw: 3.2 },
  { x: 8.1, y: 0.2, w: 3.6, d: 4.4, tone: 'micro' as const, gap: 1.0, pw: 3.2 },
]
const TONE: Record<Plate['tone'], ShadeName> = {
  run: 'stack',
  wait: 'macro',
  ok: 'micro',
  bad: 'webapi',
  idle: 'neutral',
}

export function Scene({ step }: { step: Step }) {
  const lists = [step.code, step.test, step.results]
  const order = [2, 1, 0] // back to front: runner, test, code

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={lists
        .map((l, i) => `${step.pads[i]}: ${l.length ? l.map((p) => p.label).join(', ') : 'empty'}`)
        .join('. ')}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {PADS.map((p, i) => (
        <IsoPad
          key={i}
          x={p.x}
          y={p.y}
          w={p.w}
          d={p.d}
          tone={p.tone}
          label={step.pads[i]}
          active={lists[i].length > 0}
        />
      ))}

      {order.map((i) => {
        const p = PADS[i]
        const y = (k: number) => p.y + 0.3 + k * p.gap
        return (
          <g key={i}>
            {lists[i].map((pl, k) =>
              pl.ring ? (
                <IsoRing
                  key={`ring-${pl.id}`}
                  cx={p.x + p.w / 2}
                  cy={y(k) + 0.4}
                  r={0.95}
                  spinning={false}
                  tone="alert"
                />
              ) : null,
            )}
            <AnimatePresence mode="popLayout">
              {lists[i].map((pl, k) => (
                <IsoBlock
                  key={pl.id}
                  at={{ x: p.x + 0.2, y: y(k), z: 0 }}
                  w={p.pw}
                  d={0.75}
                  h={pl.tone === 'idle' ? 0.1 : 0.28}
                  tone={TONE[pl.tone]}
                  label={pl.label}
                  labelOn="top"
                  active={pl.tone === 'run'}
                  enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
                  exitTo={{ x: 0, y: 0, z: 1 }}
                />
              ))}
            </AnimatePresence>
          </g>
        )
      })}
    </svg>
  )
}
