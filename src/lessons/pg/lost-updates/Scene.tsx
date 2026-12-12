import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Session, Step, Who } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: session a on
 * the left, the table in the middle, session b on the right.
 *
 *   session a   x 0.3..3.5   y 5.2..8.2   value block (what it read) + transaction plate
 *   table acct  x 4.1..7.3   y 2.6..6.6   the row, its lock plate, and the statement arriving this step in front
 *   session b   x 7.9..11.1  y 0.0..3.0
 */
const COLS = 12
const ROWS = 9
const PAD: Record<Who | 'table', { x: number; y: number }> = {
  a: { x: 0.3, y: 5.2 },
  table: { x: 4.1, y: 2.6 },
  b: { x: 7.9, y: 0 },
}

const ROW_TONE: Record<Step['row'], ShadeName> = { rest: 'micro', write: 'stack', lost: 'webapi' }
const TX: Record<Session['tx'], { tone: ShadeName; label: string }> = {
  idle: { tone: 'neutral', label: 'idle' },
  open: { tone: 'macro', label: 'transaction' },
  waiting: { tone: 'webapi', label: 'blocked by a' },
  done: { tone: 'micro', label: 'committed' },
}

export function Scene({ step }: { step: Step }) {
  const { balance, row, lock, sessions, stmt } = step
  const t = PAD.table

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`acct.balance = ${balance}${lock ? `, row locked by ${lock}` : ''}. Session a: ${
        TX[sessions.a.tx].label
      }${sessions.a.holds ? `, ${sessions.a.holds}` : ''}. Session b: ${TX[sessions.b.tx].label}${
        sessions.b.holds ? `, ${sessions.b.holds}` : ''
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PAD.a.x} y={PAD.a.y} w={3.2} d={3} tone="macro" label="session a" active={sessions.a.tx !== 'idle'} />
      <IsoPad x={t.x} y={t.y} w={3.2} d={4} tone="micro" label="table acct" active />
      <IsoPad x={PAD.b.x} y={PAD.b.y} w={3.2} d={3} tone="macro" label="session b" active={sessions.b.tx !== 'idle'} />

      {/* Back to front by x + y: session b (7.9), table (6.7), then session a (5.5, but its plates sit in front of the table's). */}
      <SessionStack who="b" s={sessions.b} />

      <IsoBlock
        at={{ x: t.x + 0.4, y: t.y + 0.3, z: 0 }}
        w={2.4}
        d={1.3}
        h={0.8}
        tone={ROW_TONE[row]}
        label={`balance ${balance}`}
        active={row === 'write'}
      />
      <AnimatePresence>
        {lock && (
          <IsoBlock
            key="lock"
            at={{ x: t.x + 0.2, y: t.y + 1.9, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone="macro"
            label={`row lock · ${lock}`}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      {row === 'lost' && <IsoRing cx={t.x + 1.6} cy={t.y + 1} r={1.5} spinning={false} tone="alert" />}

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
            enterFrom={
              stmt.by === 'a'
                ? { x: -3.8, y: 2.6, z: 0.6 }
                : stmt.by === 'b'
                  ? { x: 3.8, y: -2.6, z: 0.6 }
                  : { x: 0, y: 0, z: 1 }
            }
            exitTo={{ x: 0, y: -1, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      <SessionStack who="a" s={sessions.a} />
      {sessions.b.tx === 'waiting' && (
        <IsoRing cx={PAD.b.x + 1.6} cy={PAD.b.y + 1.5} r={1.5} spinning={false} tone="alert" />
      )}
    </svg>
  )
}

/** A session's pad contents: the value it read (back) and its transaction state (front). */
function SessionStack({ who, s }: { who: Who; s: Session }) {
  const p = PAD[who]
  return (
    <g>
      <AnimatePresence>
        {s.holds && (
          <IsoBlock
            key={`${who}-holds-${s.holds}`}
            at={{ x: p.x + 0.4, y: p.y + 0.3, z: 0 }}
            w={2.4}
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
