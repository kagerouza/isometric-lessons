import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Row, Session, Step, Who } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: session a on
 * the left, table acct in the middle, session b on the right.
 *
 *   session a   x 0.3..3.5   y 5.2..8.2   the row locks it holds (block) + transaction plate
 *   acct        x 4.1..7.3   y 2.6..7.0   row 1 and row 2 with their lock owner, the statement plate in front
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

const rowTone = (r: Row): ShadeName => (r.taken ? 'stack' : r.lock ? 'macro' : 'micro')
const TX: Record<Session['tx'], { tone: ShadeName; label: string }> = {
  idle: { tone: 'neutral', label: 'idle' },
  open: { tone: 'macro', label: 'transaction' },
  waiting: { tone: 'webapi', label: 'waiting' },
  done: { tone: 'micro', label: 'committed' },
  failed: { tone: 'webapi', label: 'failed 40P01' },
}
const txLabel = (s: Session) => (s.tx === 'waiting' ? `waits: row ${s.wants}` : TX[s.tx].label)

export function Scene({ step }: { step: Step }) {
  const { rows, sessions, stmt, cycle } = step
  const held = (who: Who) => rows.filter((r) => r.lock === who).map((r) => r.id)
  const p = PAD.table

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`acct: ${rows
        .map((r) => `row ${r.id} n=${r.n}${r.lock ? ` locked by ${r.lock}` : ''}`)
        .join(', ')}. a: ${txLabel(sessions.a)}. b: ${txLabel(sessions.b)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PAD.a.x} y={PAD.a.y} w={3.2} d={3} tone="macro" label="session a" active={sessions.a.tx !== 'idle'} />
      <IsoPad x={p.x} y={p.y} w={3.2} d={4.4} tone="micro" label="table acct" active />
      <IsoPad x={PAD.b.x} y={PAD.b.y} w={3.2} d={3} tone="macro" label="session b" active={sessions.b.tx !== 'idle'} />

      <SessionStack who="b" s={sessions.b} holds={held('b')} />

      <AnimatePresence>
        {rows.map((r) => (
          <IsoBlock
            key={`row-${r.id}`}
            at={{ x: p.x + 0.2, y: p.y + ROW_Y[r.id], z: 0 }}
            w={2.8}
            d={1}
            h={0.3}
            tone={rowTone(r)}
            label={`${r.id}: n=${r.n}${r.lock ? ` lock ${r.lock}` : ''}`}
            labelOn="top"
            active={r.taken}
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

      {cycle && <IsoRing cx={p.x + 1.6} cy={p.y + 1.4} r={1.9} spinning={false} tone="alert" />}
      <SessionStack who="a" s={sessions.a} holds={held('a')} />
      {(['a', 'b'] as const).map(
        (w) =>
          (sessions[w].tx === 'waiting' || sessions[w].tx === 'failed') && (
            <IsoRing key={`ring-${w}`} cx={PAD[w].x + 1.6} cy={PAD[w].y + 1.5} r={1.5} spinning={false} tone="alert" />
          ),
      )}
    </svg>
  )
}

/** A session's pad contents: the row locks it holds (back) and its transaction state (front). */
function SessionStack({ who, s, holds }: { who: Who; s: Session; holds: number[] }) {
  const p = PAD[who]
  return (
    <g>
      <AnimatePresence>
        {holds.length > 0 && (
          <IsoBlock
            key={`${who}-holds`}
            at={{ x: p.x + 0.2, y: p.y + 0.3, z: 0 }}
            w={2.8}
            d={1.2}
            h={0.6}
            tone="macro"
            label={`holds ${holds.join(', ')}`}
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
        label={txLabel(s)}
        labelOn="top"
      />
    </g>
  )
}
