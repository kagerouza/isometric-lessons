import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Click, Step, Who } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: click a on
 * the left, the orders table in the middle, click b on the right (the PostgreSQL course's session layout).
 *
 *   click a  x 0.3..3.5   y 5.2..8.2   the order id it got back (block) + its state (plate)
 *   orders   x 4.1..7.3   y 2.6..6.6   rows (back), the unique index plate, the statement arriving (front)
 *   click b  x 7.9..11.1  y 0.0..3.0
 */
const COLS = 12
const ROWS = 9
const PAD: Record<Who | 'table', { x: number; y: number }> = {
  a: { x: 0.3, y: 5.2 },
  table: { x: 4.1, y: 2.6 },
  b: { x: 7.9, y: 0 },
}

const STATE: Record<Click['state'], { tone: ShadeName; label: string }> = {
  idle: { tone: 'neutral', label: 'idle' },
  sent: { tone: 'macro', label: 'await POST' },
  answered: { tone: 'micro', label: 'answered' },
}

export function Scene({ step }: { step: Step }) {
  const { rows, withId, clicks, stmt, refused } = step
  const t = PAD.table
  const dup = rows.some((r) => r.dup)
  const describe = (c: Click) => `${STATE[c.state].label}${c.got ? `, got ${c.got}` : ''}`

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Orders: ${rows.length ? rows.map((r) => r.label).join(', ') : 'none in this part'}. ${
        withId ? 'Requests carry request id f-7c1' : 'Requests carry no request id'
      }. Click a: ${describe(clicks.a)}. Click b: ${describe(clicks.b)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PAD.a.x} y={PAD.a.y} w={3.2} d={3} tone="macro" label="click a" active={clicks.a.state !== 'idle'} />
      <IsoPad x={t.x} y={t.y} w={3.2} d={4} tone="micro" label="orders" active />
      <IsoPad x={PAD.b.x} y={PAD.b.y} w={3.2} d={3} tone="macro" label="click b" active={clicks.b.state !== 'idle'} />

      {/* Back to front: click b, the table, then click a, whose plates sit furthest forward. */}
      <ClickStack who="b" c={clicks.b} />

      <AnimatePresence>
        {rows.map((r, i) => (
          <IsoBlock
            key={r.id}
            at={{ x: t.x + 0.2, y: t.y + 0.2 + i * 0.95, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.45}
            tone={r.dup ? 'webapi' : 'micro'}
            label={r.label}
            labelOn="top"
            active={stmt?.id.startsWith('ins') && !refused && i === rows.length - 1}
            enterFrom={{ x: 0, y: 1.5, z: 0.8 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      {dup && <IsoRing cx={t.x + 1.6} cy={t.y + 1.1} r={1.5} spinning={false} tone="alert" />}

      <IsoBlock
        at={{ x: t.x + 0.2, y: t.y + 2.05, z: 0 }}
        w={2.8}
        d={0.7}
        h={0.2}
        tone={refused ? 'webapi' : withId ? 'macro' : 'neutral'}
        label={withId ? 'unique f-7c1' : 'unique: null'}
        labelOn="top"
        active={refused}
      />

      <AnimatePresence>
        {stmt && (
          <IsoBlock
            key={stmt.id}
            at={{ x: t.x + 0.2, y: t.y + 3, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone="stack"
            label={stmt.label}
            labelOn="top"
            enterFrom={stmt.by === 'a' ? { x: -3.8, y: 2.6, z: 0.6 } : { x: 3.8, y: -2.6, z: 0.6 }}
            exitTo={{ x: 0, y: -1, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      <ClickStack who="a" c={clicks.a} />
    </svg>
  )
}

/** A click's pad contents: the order id it got back (back) and its state (front). */
function ClickStack({ who, c }: { who: Who; c: Click }) {
  const p = PAD[who]
  return (
    <g>
      <AnimatePresence>
        {c.got && (
          <IsoBlock
            key={`${who}-got-${c.got}`}
            at={{ x: p.x + 0.4, y: p.y + 0.3, z: 0 }}
            w={2.4}
            d={1.2}
            h={0.6}
            tone={c.dup ? 'webapi' : 'micro'}
            label={c.got}
            enterFrom={{ x: who === 'a' ? 3.8 : -3.8, y: who === 'a' ? -2.6 : 2.6, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: p.x + 0.2, y: p.y + 1.9, z: 0 }}
        w={2.8}
        d={0.8}
        h={0.2}
        tone={STATE[c.state].tone}
        label={STATE[c.state].label}
        labelOn="top"
        active={c.state === 'sent'}
      />
    </g>
  )
}
