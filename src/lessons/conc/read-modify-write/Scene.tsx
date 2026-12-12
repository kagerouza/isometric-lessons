import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Key, Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen (the PostgreSQL
 * course's session layout): get-then-set requests on the left, the store in the middle, incr requests on the right.
 *
 *   get + set  x 0.3..3.5   y 5.2..8.6   five request plates, one per row
 *   store      x 4.1..7.3   y 2.6..6.6   key blocks home (back) and about, the commands arriving (front plate)
 *   incr       x 7.9..11.1  y 0.0..3.4   five request plates
 */
const COLS = 12
const ROWS = 9
const PAD = {
  left: { x: 0.3, y: 5.2 },
  store: { x: 4.1, y: 2.6 },
  right: { x: 7.9, y: 0 },
}

const PLATE: Record<Plate['tone'], ShadeName> = {
  idle: 'neutral',
  wait: 'macro',
  read: 'stack',
  done: 'micro',
  lost: 'webapi',
}
const KEY: Record<Key['tone'], ShadeName> = { rest: 'micro', write: 'stack', lost: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { left, right, home, about, stmt } = step
  const s = PAD.store

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Store: home = ${home.value}${about ? `, about = ${about.value}` : ''}. Get and set requests: ${
        left.map((p) => p.label).join(', ') || 'none'
      }. Incr requests: ${right.map((p) => p.label).join(', ') || 'none'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PAD.left.x} y={PAD.left.y} w={3.2} d={3.4} tone="macro" label="get + set" active={left.length > 0} />
      <IsoPad x={s.x} y={s.y} w={3.2} d={4} tone="micro" label="store" active />
      <IsoPad x={PAD.right.x} y={PAD.right.y} w={3.2} d={3.4} tone="macro" label="incr" active={right.length > 0} />

      {/* Back to front: incr requests, the store, then the get + set requests. */}
      <Plates side="right" plates={right} />

      <KeyBlock id="home" k={home} y={s.y + 0.3} />
      {home.tone === 'lost' && <IsoRing cx={s.x + 1.6} cy={s.y + 0.85} r={1.1} spinning={false} tone="alert" />}
      <AnimatePresence>{about && <KeyBlock id="about" k={about} y={s.y + 1.7} />}</AnimatePresence>

      <AnimatePresence>
        {stmt && (
          <IsoBlock
            key={stmt.id}
            at={{ x: s.x + 0.2, y: s.y + 3.1, z: 0 }}
            w={2.8}
            d={0.7}
            h={0.2}
            tone="stack"
            label={stmt.label}
            labelOn="top"
            enterFrom={stmt.by === 'left' ? { x: -3.8, y: 2.6, z: 0.6 } : { x: 3.8, y: -2.6, z: 0.6 }}
            exitTo={{ x: 0, y: -1, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      <Plates side="left" plates={left} />
    </svg>
  )
}

function KeyBlock({ id, k, y }: { id: string; k: Key; y: number }) {
  return (
    <IsoBlock
      key={id}
      at={{ x: PAD.store.x + 0.3, y, z: 0 }}
      w={2.6}
      d={1.1}
      h={0.3}
      tone={KEY[k.tone]}
      label={`${id} = ${k.value}`}
      labelOn="top"
      active={k.tone === 'write'}
      enterFrom={{ x: 0, y: 0, z: 1 }}
      exitTo={{ x: 0, y: 0, z: 1 }}
    />
  )
}

/** One thin plate per request, stacked front to back on its pad. */
function Plates({ side, plates }: { side: 'left' | 'right'; plates: Plate[] }) {
  const p = PAD[side]
  return (
    <AnimatePresence>
      {plates.map((pl, i) => (
        <IsoBlock
          key={`${side}-${pl.id}`}
          at={{ x: p.x + 0.2, y: p.y + 0.2 + i * 0.62, z: 0 }}
          w={2.8}
          d={0.5}
          h={0.15}
          tone={PLATE[pl.tone]}
          label={pl.label}
          labelOn="top"
          active={pl.tone === 'read'}
          enterFrom={{ x: 0, y: 0, z: 1 }}
          exitTo={{ x: 0, y: 0, z: 1 }}
        />
      ))}
    </AnimatePresence>
  )
}
