import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Req, Step, Who } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: request a on
 * the left, the table in the middle, request b on the right (the PostgreSQL course's session layout).
 *
 *   request a  x 0.3..3.5   y 5.2..8.2   what it learned (block) + its state (plate)
 *   table      x 4.1..7.3   y 2.6..6.6   rows (back), the unique index plate, the statement arriving (front)
 *   request b  x 7.9..11.1  y 0.0..3.0
 */
const COLS = 12
const ROWS = 9
const PAD: Record<Who | 'table', { x: number; y: number }> = {
  a: { x: 0.3, y: 5.2 },
  table: { x: 4.1, y: 2.6 },
  b: { x: 7.9, y: 0 },
}

const STATE: Record<Req['state'], { tone: ShadeName; label: string }> = {
  idle: { tone: 'neutral', label: 'idle' },
  waiting: { tone: 'macro', label: 'await…' },
  decided: { tone: 'stack', label: 'email free' },
  created: { tone: 'micro', label: 'created' },
  taken: { tone: 'micro', label: 'taken' },
}

export function Scene({ step }: { step: Step }) {
  const { rows, table, reqs, stmt, refused } = step
  const t = PAD.table
  const dup = rows.some((r) => r.dup)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Table ${table}: ${rows.length ? rows.map((r) => r.label).join(', ') : 'empty'}. Request a: ${
        STATE[reqs.a.state].label
      }${reqs.a.knows ? `, ${reqs.a.knows}` : ''}. Request b: ${STATE[reqs.b.state].label}${
        reqs.b.knows ? `, ${reqs.b.knows}` : ''
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PAD.a.x} y={PAD.a.y} w={3.2} d={3} tone="macro" label="request a" active={reqs.a.state !== 'idle'} />
      <IsoPad x={t.x} y={t.y} w={3.2} d={4} tone="micro" label={`table ${table}`} active />
      <IsoPad x={PAD.b.x} y={PAD.b.y} w={3.2} d={3} tone="macro" label="request b" active={reqs.b.state !== 'idle'} />

      {/* Back to front: request b, the table, then request a, whose plates sit furthest forward. */}
      <ReqStack who="b" r={reqs.b} />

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
            active={stmt?.id.startsWith('ins') && i === rows.length - 1}
            enterFrom={{ x: 0, y: 1.5, z: 0.8 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      {dup && <IsoRing cx={t.x + 1.6} cy={t.y + 1.1} r={1.5} spinning={false} tone="alert" />}

      <AnimatePresence>
        {table === 'safe' && (
          <IsoBlock
            key="unique"
            at={{ x: t.x + 0.2, y: t.y + 2.05, z: 0 }}
            w={2.8}
            d={0.7}
            h={0.2}
            tone={refused ? 'webapi' : 'macro'}
            label="unique(email)"
            labelOn="top"
            active={refused}
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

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

      <ReqStack who="a" r={reqs.a} />
    </svg>
  )
}

/** A request's pad contents: what it learned from the database (back) and its state (front). */
function ReqStack({ who, r }: { who: Who; r: Req }) {
  const p = PAD[who]
  return (
    <g>
      <AnimatePresence>
        {r.knows && (
          <IsoBlock
            key={`${who}-knows-${r.knows}`}
            at={{ x: p.x + 0.4, y: p.y + 0.3, z: 0 }}
            w={2.4}
            d={1.2}
            h={0.6}
            tone="macro"
            label={r.knows}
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
        tone={STATE[r.state].tone}
        label={STATE[r.state].label}
        labelOn="top"
        active={r.state === 'decided'}
      />
    </g>
  )
}
