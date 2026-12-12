import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { Session, Step, Tuple, Who } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: session a on
 * the left, page 0 of table t in the middle, session b on the right.
 *
 *   session a   x 0.3..3.5   y 5.2..8.2   what its last SELECT saw (block) + transaction plate
 *   page 0      x 4.1..7.3   y 2.6..7.0   slot 1 and slot 2 as rows (tuple blocks), the statement plate in front
 *   session b   x 7.9..11.1  y 0.0..3.0
 *
 * A tuple keeps its id while it is the same row version, so VACUUM lifts v1 away and c's insert drops v3 into slot 1.
 */
const COLS = 12
const ROWS = 9
const PAD: Record<Who | 'page', { x: number; y: number }> = {
  a: { x: 0.3, y: 5.2 },
  page: { x: 4.1, y: 2.6 },
  b: { x: 7.9, y: 0 },
}
const SLOT_Y = { 1: 0.2, 2: 1.6 } as const

const TUPLE_TONE: Record<Tuple['state'], ShadeName> = {
  live: 'micro',
  pending: 'stack',
  expiring: 'macro',
  dead: 'neutral',
}
const TX: Record<Session['tx'], { tone: ShadeName; label: string }> = {
  idle: { tone: 'neutral', label: 'idle' },
  open: { tone: 'macro', label: 'transaction' },
  done: { tone: 'micro', label: 'committed' },
}

export function Scene({ step }: { step: Step }) {
  const { tuples, free = [], sessions, stmt } = step
  const p = PAD.page

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Page 0: ${tuples
        .map((t) => `slot ${t.slot} n=${t.n} xmin ${t.xmin} xmax ${t.xmax} (${t.state})`)
        .join(', ')}${free.length ? `, slot ${free.join(', ')} free` : ''}. a sees ${sessions.a.sees ?? 'nothing'}, b sees ${
        sessions.b.sees ?? 'nothing'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PAD.a.x} y={PAD.a.y} w={3.2} d={3} tone="macro" label="session a" active={sessions.a.tx !== 'idle'} />
      <IsoPad x={p.x} y={p.y} w={3.2} d={4.4} tone="micro" label="t · page 0" active />
      <IsoPad x={PAD.b.x} y={PAD.b.y} w={3.2} d={3} tone="macro" label="session b" active={sessions.b.tx !== 'idle'} />

      <SessionStack who="b" s={sessions.b} />

      {free.map((s) => (
        <IsoBlock
          key={`free-${s}`}
          at={{ x: p.x + 0.2, y: p.y + SLOT_Y[s], z: 0 }}
          w={2.8}
          d={1}
          h={0.05}
          tone="neutral"
          label={`${s}: free`}
          labelOn="top"
        />
      ))}
      <AnimatePresence>
        {tuples.map((t) => (
          <IsoBlock
            key={t.id}
            at={{ x: p.x + 0.2, y: p.y + SLOT_Y[t.slot], z: 0 }}
            w={2.8}
            d={1}
            h={0.3}
            tone={TUPLE_TONE[t.state]}
            label={`${t.slot}: n=${t.n} ${t.xmin}→${t.xmax}`}
            labelOn="top"
            active={t.state === 'pending'}
            enterFrom={{ x: 0, y: 0, z: 1.2 }}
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

/** A session's pad contents: what its last SELECT saw (back) and its transaction state (front). */
function SessionStack({ who, s }: { who: Who; s: Session }) {
  const p = PAD[who]
  return (
    <g>
      <AnimatePresence>
        {s.sees !== undefined && (
          <IsoBlock
            key={`${who}-sees-${s.sees}`}
            at={{ x: p.x + 0.4, y: p.y + 0.3, z: 0 }}
            w={2.4}
            d={1.2}
            h={0.6}
            tone="macro"
            label={`sees n = ${s.sees}`}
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
