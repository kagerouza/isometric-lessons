import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Row, Session, Step, Who } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: session a on
 * the left, the table in the middle, session b on the right (the reference lesson's layout).
 *
 *   session a   x 0.3..3.5   y 5.2..8.2   what its check returned + transaction plate
 *   table users x 4.1..7.3   y 2.6..6.6   unique index plate at the back, up to two rows, statement plate in front
 *   session b   x 7.9..11.1  y 0.0..3.0
 */
const COLS = 12
const ROWS = 9
const PAD: Record<Who | 'table', { x: number; y: number }> = {
  a: { x: 0.3, y: 5.2 },
  table: { x: 4.1, y: 2.6 },
  b: { x: 7.9, y: 0 },
}

const ROW_TONE: Record<Row['state'], ShadeName> = { pending: 'macro', ok: 'micro', dup: 'webapi' }
const TX: Record<Session['tx'], { tone: ShadeName; label: string }> = {
  idle: { tone: 'neutral', label: 'idle' },
  open: { tone: 'macro', label: 'transaction' },
  waiting: { tone: 'webapi', label: 'waiting: Lock' },
  done: { tone: 'micro', label: 'committed' },
  failed: { tone: 'webapi', label: 'unique error' },
}

export function Scene({ step }: { step: Step }) {
  const { rows, unique, sessions, stmt } = step
  const t = PAD.table

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`users: ${rows.length} row(s) for ana@x${unique ? ', unique (email) in place' : ''}. Session a: ${
        TX[sessions.a.tx].label
      }. Session b: ${TX[sessions.b.tx].label}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PAD.a.x} y={PAD.a.y} w={3.2} d={3} tone="macro" label="session a" active={sessions.a.tx !== 'idle'} />
      <IsoPad x={t.x} y={t.y} w={3.2} d={4} tone="micro" label="table users" active />
      <IsoPad x={PAD.b.x} y={PAD.b.y} w={3.2} d={3} tone="macro" label="session b" active={sessions.b.tx !== 'idle'} />

      <SessionStack who="b" s={sessions.b} />

      <AnimatePresence>
        {unique && (
          <IsoBlock
            key="unique"
            at={{ x: t.x + 0.2, y: t.y + 0.2, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.5}
            tone="macro"
            label="unique email"
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {rows.map((r, i) => (
          <IsoBlock
            key={r.id}
            at={{ x: t.x + 0.2, y: t.y + 1.1 + i * 0.9, z: 0 }}
            w={2.8}
            d={0.7}
            h={0.3}
            tone={ROW_TONE[r.state]}
            label={r.state === 'pending' ? 'ana@x · new' : 'ana@x'}
            labelOn="top"
            enterFrom={{ x: 0, y: 1.5, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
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

      <SessionStack who="a" s={sessions.a} />
      {(sessions.b.tx === 'waiting' || sessions.b.tx === 'failed') && (
        <IsoRing cx={PAD.b.x + 1.6} cy={PAD.b.y + 1.5} r={1.5} spinning={false} tone="alert" />
      )}
    </svg>
  )
}

/** A session's pad contents: what its check returned (back) and its transaction state (front). */
function SessionStack({ who, s }: { who: Who; s: Session }) {
  const p = PAD[who]
  return (
    <g>
      <AnimatePresence>
        {s.holds && (
          <IsoBlock
            key={`${who}-holds`}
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
        active={s.tx === 'waiting'}
      />
    </g>
  )
}
