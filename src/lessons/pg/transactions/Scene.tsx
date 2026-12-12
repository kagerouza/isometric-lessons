import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read level on screen: session a on the left,
 * the tables in the middle, session b on the right.
 *
 *   session a   x 0.3..3.5   y 5.2..8.2   pending changes (plates, back) + transaction plate (front)
 *   tables      x 4.1..7.3   y 2.6..6.6   orders and stock blocks (committed data), the arriving statement in front
 *   session b   x 7.9..11.1  y 0.0..3.0   what b read last
 */
const COLS = 12
const ROWS = 9
const A = { x: 0.3, y: 5.2 }
const T = { x: 4.1, y: 2.6 }
const B = { x: 7.9, y: 0 }

const TX: Record<Step['a']['tx'], { tone: ShadeName; label: string }> = {
  idle: { tone: 'neutral', label: 'idle' },
  open: { tone: 'macro', label: 'transaction' },
  aborted: { tone: 'webapi', label: 'aborted' },
  done: { tone: 'micro', label: 'committed' },
}
const TABLE_TONE: Record<Step['tableState'], ShadeName> = { rest: 'micro', write: 'stack', bad: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { table, tableState, a, bSees, stmt } = step
  const tone = TABLE_TONE[tableState]

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Committed: ${table.orders} orders, stock ${table.stock}. Session a: ${TX[a.tx].label}${
        a.pending.length ? `, pending ${a.pending.join(' and ')}` : ''
      }.${bSees ? ` Session b read ${bSees}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={A.x} y={A.y} w={3.2} d={3} tone="macro" label="session a" active={a.tx !== 'idle'} />
      <IsoPad x={T.x} y={T.y} w={3.2} d={4} tone="micro" label="committed" active />
      <IsoPad x={B.x} y={B.y} w={3.2} d={3} tone="macro" label="session b" active={bSees !== undefined} />

      {/* Back to front: session b, the tables, then session a. */}
      <AnimatePresence>
        {bSees && (
          <IsoBlock
            key={`b-${bSees}`}
            at={{ x: B.x + 0.2, y: B.y + 0.6, z: 0 }}
            w={2.8}
            d={1.2}
            h={0.5}
            tone="macro"
            label={bSees}
            enterFrom={{ x: -3.8, y: 2.6, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

      <IsoBlock
        at={{ x: T.x + 0.2, y: T.y + 0.3, z: 0 }}
        w={2.8}
        d={1.1}
        h={0.35}
        tone={tone}
        label={`orders · ${table.orders}`}
        labelOn="top"
        active={tableState !== 'rest'}
      />
      <IsoBlock
        at={{ x: T.x + 0.2, y: T.y + 1.6, z: 0 }}
        w={2.8}
        d={1.1}
        h={0.35}
        tone={tableState === 'bad' ? 'micro' : tone}
        label={`stock · ${table.stock}`}
        labelOn="top"
        active={tableState === 'write'}
      />
      {tableState === 'bad' && <IsoRing cx={T.x + 1.6} cy={T.y + 0.8} r={1.4} spinning={false} tone="alert" />}
      <AnimatePresence>
        {stmt && (
          <IsoBlock
            key={stmt.id}
            at={{ x: T.x + 0.2, y: T.y + 3, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.2}
            tone={stmt.failed ? 'webapi' : 'stack'}
            label={stmt.label}
            labelOn="top"
            enterFrom={stmt.by === 'a' ? { x: -3.8, y: 2.6, z: 0.6 } : { x: 3.8, y: -2.6, z: 0.6 }}
            exitTo={{ x: 0, y: -1, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {a.pending.map((p, i) => (
          <IsoBlock
            key={`a-${p}`}
            at={{ x: A.x + 0.2, y: A.y + 0.2 + i * 0.7, z: 0 }}
            w={2.8}
            d={0.6}
            h={0.3}
            tone={a.tx === 'aborted' ? 'neutral' : 'macro'}
            label={p}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            // Committed changes fly into the tables; rolled-back ones (only ever from an aborted state) just vanish.
            exitTo={a.tx === 'aborted' ? { x: 0, y: 0, z: 1 } : { x: 3.8, y: -2.5 + i * 0.6, z: 0.3 }}
          />
        ))}
      </AnimatePresence>
      <IsoBlock
        at={{ x: A.x + 0.2, y: A.y + 1.9, z: 0 }}
        w={2.8}
        d={0.8}
        h={0.2}
        tone={TX[a.tx].tone}
        label={TX[a.tx].label}
        labelOn="top"
        active={a.tx === 'aborted'}
      />
      {a.tx === 'aborted' && <IsoRing cx={A.x + 1.6} cy={A.y + 2.3} r={1.5} spinning={false} tone="alert" />}
    </svg>
  )
}
