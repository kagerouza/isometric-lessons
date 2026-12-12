import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Obj, Step, Token } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the request
 * body on the left, the keys as the merge walks them in the middle, the objects in the process on the right.
 *
 *   request  x 0.3..3.5   y 5.4..8.4   the body (block) + which merge runs (plate)
 *   keys     x 4.1..7.7   y 2.8..7.6   one plate per key, back to front
 *   objects  x 8.1..11.7  y 0.2..5.0   Object.prototype at the back (relabelled proto.isAdmin once polluted),
 *                                     then settings, ana and a new {} in front of it
 */
const COLS = 12
const ROWS = 9
const REQ = { x: 0.3, y: 5.4 }
const MID = { x: 4.1, y: 2.8 }
const RIGHT = { x: 8.1, y: 0.2 }

const TOKEN: Record<Token['kind'], ShadeName> = { data: 'micro', inject: 'webapi', dead: 'neutral' }
const OBJ: Record<Obj['state'], ShadeName> = { rest: 'neutral', ok: 'micro', leak: 'webapi' }
const rowY = (i: number) => RIGHT.y + 0.3 + i * 1.1

export function Scene({ step }: { step: Step }) {
  const { mode, body, keys, polluted, objs } = step
  const leaks = objs.map((o, i) => ({ o, i })).filter(({ o }) => o.state === 'leak' && o.id !== 'proto')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${mode}${body ? ' with the JSON body' : ''}. Keys: ${
        keys.length ? keys.map((k) => `${k.label} (${k.kind})`).join(', ') : 'none'
      }. ${polluted ? 'Object.prototype has isAdmin: true. ' : ''}Objects: ${objs
        .map((o) => `${o.label} ${o.state}`)
        .join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={REQ.x} y={REQ.y} w={3.2} d={3} tone="stack" label="request" active={body} />
      <IsoPad x={MID.x} y={MID.y} w={3.6} d={4.8} tone="macro" label="keys" active={keys.length > 0} />
      <IsoPad x={RIGHT.x} y={RIGHT.y} w={3.6} d={4.8} tone="micro" label="process" active />

      {/* Back to front: the objects, the keys, then the request. (alert rings first, under the plates). */}
      {leaks.map(({ o, i }) => (
        <IsoRing key={`ring-${o.id}`} cx={RIGHT.x + 1.8} cy={rowY(i) + 0.4} r={1.0} spinning={false} tone="alert" />
      ))}
      {objs.map((o, i) => (
        <IsoBlock
          key={o.id}
          at={{ x: RIGHT.x + 0.2, y: rowY(i), z: 0 }}
          w={3.2}
          d={0.8}
          h={o.state === 'rest' ? 0.12 : 0.28}
          tone={o.id === 'proto' && o.state === 'rest' ? 'macro' : OBJ[o.state]}
          label={o.id === 'proto' && polluted ? 'proto.isAdmin' : o.label}
          labelOn="top"
          active={o.state !== 'rest'}
        />
      ))}

      <AnimatePresence>
        {keys.map((k, i) => (
          <IsoBlock
            key={`${mode}-${i}-${k.label}`}
            at={{ x: MID.x + 0.2, y: MID.y + 0.3 + i * 0.85, z: 0 }}
            w={3.2}
            d={0.7}
            h={k.kind === 'dead' ? 0.1 : 0.25}
            tone={TOKEN[k.kind]}
            label={k.label}
            labelOn="top"
            active={k.kind === 'inject'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {body && (
          <IsoBlock
            key="body"
            at={{ x: REQ.x + 0.2, y: REQ.y + 0.3, z: 0 }}
            w={2.8}
            d={1.2}
            h={0.6}
            tone="stack"
            label="JSON body"
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: REQ.x + 0.2, y: REQ.y + 1.9, z: 0 }}
        w={2.8}
        d={0.8}
        h={0.2}
        tone={mode === 'merge' ? 'neutral' : 'micro'}
        label={mode === 'merge' ? 'merge()' : 'mergeSafe()'}
        labelOn="top"
      />
    </svg>
  )
}
