import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Cond, Row, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: ana's request
 * on the left, the WHERE clause in the middle, the invoices table on the right (the course's request → interpreter →
 * protected thing layout).
 *
 *   request   x 0.3..3.5   y 5.4..8.4   the URL asked for, the reply, the session (front)
 *   where     x 4.1..7.7   y 2.8..6.2   one plate per condition
 *   invoices  x 8.1..11.7  y 0.2..4.4   rows, then the empty slot for id 3
 */
const COLS = 12
const ROWS = 9
const REQ = { x: 0.3, y: 5.4 }
const QRY = { x: 4.1, y: 2.8 }
const DB = { x: 8.1, y: 0.2 }

const COND: Record<Cond['kind'], ShadeName> = { code: 'macro', check: 'micro', missing: 'webapi' }
const ROW: Record<Row['state'], ShadeName> = { rest: 'neutral', ok: 'micro', leak: 'webapi' }
const REPLY: Record<NonNullable<Step['reply']>['tone'], ShadeName> = { ok: 'micro', leak: 'webapi', none: 'neutral' }

export function Scene({ step }: { step: Step }) {
  const { ask, reply, where, rows, ghost } = step
  const rowY = (i: number) => DB.y + 0.3 + i * 1.05

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`ana, logged in${ask ? `, asks ${ask}` : ''}${reply ? `, gets ${reply.label}` : ''}. WHERE ${
        where.length ? where.map((c) => `${c.label} (${c.kind})`).join(' and ') : 'not run yet'
      }. Invoices: ${rows.map((r) => `${r.label} ${r.state}`).join(', ')}${ghost ? '; no invoice 3' : ''}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={REQ.x} y={REQ.y} w={3.2} d={3} tone="stack" label="ana's request" active={!!ask} />
      <IsoPad x={QRY.x} y={QRY.y} w={3.6} d={3.4} tone="macro" label="where …" active={where.length > 0} />
      <IsoPad x={DB.x} y={DB.y} w={3.6} d={4.2} tone="micro" label="invoices" active />

      {/* Back to front: the table, the WHERE clause, then the request. */}
      {rows.map((r, i) => (
        <IsoBlock
          key={r.id}
          at={{ x: DB.x + 0.2, y: rowY(i), z: 0 }}
          w={3.2}
          d={0.8}
          h={r.state === 'rest' ? 0.3 : 0.5}
          tone={ROW[r.state]}
          label={r.label}
          labelOn="top"
          active={r.state !== 'rest'}
        />
      ))}
      <AnimatePresence>
        {ghost && (
          <IsoBlock
            key="ghost"
            at={{ x: DB.x + 0.2, y: rowY(2), z: 0 }}
            w={3.2}
            d={0.8}
            h={0.05}
            tone="neutral"
            label="3 · no such row"
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 0.6 }}
          />
        )}
      </AnimatePresence>
      {rows.map((r, i) =>
        r.state === 'leak' ? (
          <IsoRing key={`ring-${r.id}`} cx={DB.x + 1.8} cy={rowY(i) + 0.4} r={1.4} spinning={false} tone="alert" />
        ) : null,
      )}

      <AnimatePresence>
        {where.map((c, i) => (
          <IsoBlock
            key={`${i}-${c.label}`}
            at={{ x: QRY.x + 0.2, y: QRY.y + 0.4 + i * 1.1, z: 0 }}
            w={3.2}
            d={0.8}
            h={c.kind === 'missing' ? 0.05 : 0.3}
            tone={COND[c.kind]}
            label={c.label}
            labelOn="top"
            active={c.kind !== 'code'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {ask && (
          <IsoBlock
            key={`ask-${ask}`}
            at={{ x: REQ.x + 0.2, y: REQ.y + 0.25, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.3}
            tone="stack"
            label={ask.replace('GET ', '')}
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 3.8, y: -2.6, z: 0.6 }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {reply && (
          <IsoBlock
            key={`reply-${ask}-${reply.label}`}
            at={{ x: REQ.x + 0.2, y: REQ.y + 1.2, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.3}
            tone={REPLY[reply.tone]}
            label={reply.label}
            labelOn="top"
            active={reply.tone === 'leak'}
            enterFrom={{ x: 3.8, y: -2.6, z: 0.8 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: REQ.x + 0.2, y: REQ.y + 2.15, z: 0 }}
        w={2.8}
        d={0.6}
        h={0.15}
        tone="macro"
        label="session: ana"
        labelOn="top"
      />
    </svg>
  )
}
