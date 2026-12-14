import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the sessions
 * on the left (the backfill job and the live app), the statements in flight in the middle, the orders table on the right.
 *
 *   sessions   x 0.3..3.5   y 5.4..8.4   the job and the app; coral while waiting or crashed
 *   statement  x 4.1..7.7   y 2.8..7.0   the statements this step and how they went
 *   orders     x 8.1..11.7  y 0.2..4.6   the table as four ranges of 5000 ids: null, locked or filled
 */
const COLS = 12
const ROWS = 9
const APP = { x: 0.3, y: 5.4 }
const MID = { x: 4.1, y: 2.8 }
const DB = { x: 8.1, y: 0.2 }

const TONE: Record<Plate['state'], ShadeName> = {
  run: 'stack',
  data: 'macro',
  ok: 'micro',
  bad: 'webapi',
  off: 'neutral',
}
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }
const raised = (p: Plate) => (p.state === 'bad' ? 0.35 : 0.2)
const describe = (ps: Plate[]) => ps.map((p) => `${p.label} (${p.state})`).join(', ') || 'empty'

export function Scene({ step }: { step: Step }) {
  const { left, mid, right } = step
  const rightY = (i: number) => DB.y + 0.3 + i * 1.1
  const midY = (i: number) => MID.y + 0.4 + i * 1.1
  const leftY = (i: number) => APP.y + 0.3 + i * 0.95
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Sessions: ${describe(left)}. Statement: ${describe(mid)}. Orders: ${describe(right)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={APP.x} y={APP.y} w={3.2} d={3} tone="macro" label="sessions" active={left.some((p) => p.state === 'run')} />
      <IsoPad x={MID.x} y={MID.y} w={3.6} d={4.2} tone="stack" label="statement" active={mid.length > 0} />
      <IsoPad x={DB.x} y={DB.y} w={3.6} d={4.4} tone="micro" label="orders" active={right.some((p) => p.state === 'run')} />

      {/* Back to front: the table, the query, then the servers. Rings first, under the plates. */}
      {right.map((p, i) =>
        p.state === 'bad' ? (
          <IsoRing key={`ring-${p.id}`} cx={DB.x + 1.8} cy={rightY(i) + 0.4} r={0.9} spinning={false} tone="alert" />
        ) : null,
      )}
      <AnimatePresence mode="popLayout">
        {right.map((p, i) => (
          <IsoBlock
            key={p.id}
            at={{ x: DB.x + 0.2, y: rightY(i), z: 0 }}
            w={3.2}
            d={0.8}
            h={raised(p)}
            tone={TONE[p.state]}
            label={p.label}
            labelOn="top"
            active={p.state === 'run'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      {mid.map((p, i) =>
        p.state === 'bad' ? (
          <IsoRing key={`ring-${p.id}`} cx={MID.x + 1.8} cy={midY(i) + 0.4} r={0.9} spinning={false} tone="alert" />
        ) : null,
      )}
      <AnimatePresence mode="popLayout">
        {mid.map((p, i) => (
          <IsoBlock
            key={p.id}
            at={{ x: MID.x + 0.2, y: midY(i), z: 0 }}
            w={3.2}
            d={0.8}
            h={raised(p)}
            tone={TONE[p.state]}
            label={p.label}
            labelOn="top"
            active={p.state === 'run'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      {left.map((p, i) =>
        p.state === 'bad' ? (
          <IsoRing key={`ring-${p.id}`} cx={APP.x + 1.6} cy={leftY(i) + 0.35} r={0.8} spinning={false} tone="alert" />
        ) : null,
      )}
      <AnimatePresence mode="popLayout">
        {left.map((p, i) => (
          <IsoBlock
            key={p.id}
            at={{ x: APP.x + 0.2, y: leftY(i), z: 0 }}
            w={2.8}
            d={0.7}
            h={raised(p)}
            tone={TONE[p.state]}
            label={p.label}
            labelOn="top"
            active={p.state === 'run'}
            enterFrom={{ x: 0, y: 1, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
