import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Hole, Note, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: ana's request
 * on the left, the review checklist for share() in the middle, what the endpoint protects on the right.
 *
 *   request    x 0.3..3.5   y 5.4..8.4   the request in flight (back), the reply (front)
 *   checklist  x 4.1..7.7   y 2.6..7.0   five plates, worst hole at the back
 *   protected  x 8.1..11.7  y 0.2..3.8   note 1, note 2, then the database password
 */
const COLS = 12
const ROWS = 9
const REQ = { x: 0.3, y: 5.4 }
const CHK = { x: 4.1, y: 2.6 }
const DB = { x: 8.1, y: 0.2 }

const HOLES = ['1 SQL glued', '2 no owner', '3 body spread', '4 secret in 500', '5 no size cap']
const HOLE: Record<Hole, ShadeName> = { unknown: 'neutral', open: 'webapi', fixed: 'micro' }
const NOTE: Record<Note['state'], ShadeName> = { rest: 'neutral', ok: 'micro', leak: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { req, reply, holes, focus, notes, secret } = step
  const things = [...notes, { id: 'pw', label: 'db pw: hunter2', state: secret }]
  const rowY = (i: number) => DB.y + 0.3 + i * 1.05

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${req ? `Request: ${req}. ` : ''}${reply ? `Reply: ${reply.label}. ` : ''}Checklist: ${HOLES.map(
        (h, i) => `${h} ${holes[i]}`,
      ).join(', ')}. ${things.map((t) => `${t.label} ${t.state}`).join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={REQ.x} y={REQ.y} w={3.4} d={3} tone="stack" label="ana's request" active={!!req} />
      <IsoPad x={CHK.x} y={CHK.y} w={3.6} d={4.4} tone="macro" label="share() review" active />
      <IsoPad x={DB.x} y={DB.y} w={3.6} d={3.6} tone="micro" label="protected" active />

      {/* Back to front: what is protected, the checklist, then the request. */}
      {things.map((t, i) =>
        t.state === 'leak' ? (
          <IsoRing key={`ring-${t.id}`} cx={DB.x + 1.8} cy={rowY(i) + 0.4} r={0.9} spinning={false} tone="alert" />
        ) : null,
      )}
      {things.map((t, i) => (
        <IsoBlock
          key={t.id}
          at={{ x: DB.x + 0.2, y: rowY(i), z: 0 }}
          w={3.2}
          d={0.8}
          h={t.state === 'rest' ? 0.3 : 0.5}
          tone={NOTE[t.state]}
          label={t.label}
          labelOn="top"
          active={t.state === 'leak'}
        />
      ))}

      {HOLES.map((h, i) => (
        <IsoBlock
          key={h}
          at={{ x: CHK.x + 0.2, y: CHK.y + 0.3 + i * 0.8, z: 0 }}
          w={3.2}
          d={0.65}
          h={focus === i ? 0.45 : 0.2}
          tone={HOLE[holes[i]]}
          label={h}
          labelOn="top"
          active={focus === i}
        />
      ))}

      <AnimatePresence>
        {req && (
          <IsoBlock
            key={`req-${req}`}
            at={{ x: REQ.x + 0.2, y: REQ.y + 0.3, z: 0 }}
            w={3}
            d={0.8}
            h={0.3}
            tone="stack"
            label={req}
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 3.8, y: -2.6, z: 0.6 }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {reply && (
          <IsoBlock
            key={`reply-${req}`}
            at={{ x: REQ.x + 0.2, y: REQ.y + 1.6, z: 0 }}
            w={3}
            d={0.8}
            h={0.3}
            tone={reply.leak ? 'webapi' : 'neutral'}
            label={reply.label}
            labelOn="top"
            active={reply.leak}
            enterFrom={{ x: 3.8, y: -2.6, z: 0.8 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
