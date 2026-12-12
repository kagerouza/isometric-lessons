import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Doc, Session, Step, Who } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: session a (Ann)
 * on the left, table doc in the middle, session b (Bo) on the right.
 *
 *   session a   x 0.3..3.5   y 5.2..8.2   what its count returned (block) + transaction plate
 *   doc         x 4.1..7.3   y 2.6..7.0   Ann's row and Bo's row, the statement plate in front
 *   session b   x 7.9..11.1  y 0.0..3.0
 */
const COLS = 12
const ROWS = 9
const PAD: Record<Who | 'table', { x: number; y: number }> = {
  a: { x: 0.3, y: 5.2 },
  table: { x: 4.1, y: 2.6 },
  b: { x: 7.9, y: 0 },
}
const ROW_Y = { ann: 0.2, bo: 1.6 } as const

const docTone = (d: Doc): ShadeName => (d.state === 'fresh' ? 'stack' : d.onCall ? 'micro' : 'neutral')
const TX: Record<Session['tx'], { tone: ShadeName; label: string }> = {
  idle: { tone: 'neutral', label: 'idle' },
  rr: { tone: 'macro', label: 'RR · open' },
  ser: { tone: 'macro', label: 'SER · open' },
  done: { tone: 'micro', label: 'committed' },
  failed: { tone: 'webapi', label: 'failed 40001' },
}

export function Scene({ step }: { step: Step }) {
  const { docs, sessions, stmt, broken } = step
  const p = PAD.table

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`doc: ${docs.map((d) => `${d.name} ${d.onCall ? 'on call' : 'off'}`).join(', ')}. a: ${
        TX[sessions.a.tx].label
      }. b: ${TX[sessions.b.tx].label}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PAD.a.x} y={PAD.a.y} w={3.2} d={3} tone="macro" label="session a" active={sessions.a.tx !== 'idle'} />
      <IsoPad x={p.x} y={p.y} w={3.2} d={4.4} tone="micro" label="table doc" active />
      <IsoPad x={PAD.b.x} y={PAD.b.y} w={3.2} d={3} tone="macro" label="session b" active={sessions.b.tx !== 'idle'} />

      <SessionStack who="b" s={sessions.b} />

      <AnimatePresence>
        {docs.map((d) => (
          <IsoBlock
            key={`doc-${d.name}`}
            at={{ x: p.x + 0.2, y: p.y + ROW_Y[d.name], z: 0 }}
            w={2.8}
            d={1}
            h={0.3}
            tone={docTone(d)}
            label={`${d.name}: ${d.onCall ? 'on call' : 'off'}`}
            labelOn="top"
            active={d.state === 'fresh'}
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

      {broken && <IsoRing cx={p.x + 1.6} cy={p.y + 1.4} r={1.9} spinning={false} tone="alert" />}
      <SessionStack who="a" s={sessions.a} />
      {sessions.b.tx === 'failed' && (
        <IsoRing cx={PAD.b.x + 1.6} cy={PAD.b.y + 1.5} r={1.5} spinning={false} tone="alert" />
      )}
    </svg>
  )
}

/** A session's pad contents: what its count returned (back) and its transaction state (front). */
function SessionStack({ who, s }: { who: Who; s: Session }) {
  const p = PAD[who]
  return (
    <g>
      <AnimatePresence>
        {s.holds && (
          <IsoBlock
            key={`${who}-holds-${s.holds}`}
            at={{ x: p.x + 0.2, y: p.y + 0.3, z: 0 }}
            w={2.8}
            d={1.2}
            h={0.6}
            tone="macro"
            label={s.holds}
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
