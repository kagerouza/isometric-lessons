import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { Row, Session, Step, Who } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: session a on
 * the left, table acct in the middle, session b on the right.
 *
 *   session a   x 0.3..3.5   y 5.2..8.2   what its last SELECT saw (block) + isolation level plate
 *   acct        x 4.1..7.3   y 2.6..7.0   row 1 and row 2 as blocks, the statement plate in front
 *   session b   x 7.9..11.1  y 0.0..3.0
 */
const COLS = 12
const ROWS = 9
const PAD: Record<Who | 'table', { x: number; y: number }> = {
  a: { x: 0.3, y: 5.2 },
  table: { x: 4.1, y: 2.6 },
  b: { x: 7.9, y: 0 },
}
const ROW_Y = { 1: 0.2, 2: 1.6 } as const

const ROW_TONE: Record<Row['state'], ShadeName> = { fresh: 'stack', rest: 'micro' }
const TX: Record<Session['tx'], { tone: ShadeName; label: string }> = {
  idle: { tone: 'neutral', label: 'idle' },
  rc: { tone: 'macro', label: 'RC: new snap' },
  rr: { tone: 'macro', label: 'RR: one snap' },
  done: { tone: 'micro', label: 'committed' },
}

export function Scene({ step }: { step: Step }) {
  const { rows, sessions, stmt } = step
  const p = PAD.table

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`acct: ${rows.map((r) => `row ${r.id} = ${r.balance}`).join(', ')}. a: ${TX[sessions.a.tx].label}${
        sessions.a.sees ? `, saw ${sessions.a.sees}` : ''
      }. b: ${TX[sessions.b.tx].label}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PAD.a.x} y={PAD.a.y} w={3.2} d={3} tone="macro" label="session a" active={sessions.a.tx !== 'idle'} />
      <IsoPad x={p.x} y={p.y} w={3.2} d={4.4} tone="micro" label="table acct" active />
      <IsoPad x={PAD.b.x} y={PAD.b.y} w={3.2} d={3} tone="macro" label="session b" active={sessions.b.tx !== 'idle'} />

      <SessionStack who="b" s={sessions.b} />

      <AnimatePresence>
        {rows.map((r) => (
          <IsoBlock
            key={`row-${r.id}`}
            at={{ x: p.x + 0.2, y: p.y + ROW_Y[r.id], z: 0 }}
            w={2.8}
            d={1}
            h={0.3}
            tone={ROW_TONE[r.state]}
            label={`id ${r.id}: ${r.balance}`}
            labelOn="top"
            active={r.state === 'fresh'}
            enterFrom={{ x: 3.8, y: -2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1.2 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {stmt && (
          <IsoBlock
            key={stmt.id}
            at={{ x: p.x + 0.2, y: p.y + 3.4, z: 0 }}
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

      <SessionStack who="a" s={sessions.a} />
    </svg>
  )
}

/** A session's pad contents: what its last SELECT saw (back, lit when it took a fresh snapshot) and its level (front). */
function SessionStack({ who, s }: { who: Who; s: Session }) {
  const p = PAD[who]
  return (
    <g>
      <AnimatePresence>
        {s.sees && (
          <IsoBlock
            key={`${who}-sees-${s.sees}`}
            at={{ x: p.x + 0.2, y: p.y + 0.3, z: 0 }}
            w={2.8}
            d={1.2}
            h={0.6}
            tone="macro"
            label={s.sees}
            active={s.snap}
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
        tone={TX[s.tx].tone}
        label={TX[s.tx].label}
        labelOn="top"
      />
    </g>
  )
}
