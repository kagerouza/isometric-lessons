import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Actor, Step, Who } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read level on screen (the PostgreSQL
 * course's session layout): request or server a on the left, the hits table in the middle, b on the right.
 *
 *   a       x 0.3..3.5   y 5.2..8.6   its mutex (back), what it read (middle), its state plate (front)
 *   table   x 4.1..7.3   y 2.6..6.6   the hits row, the statement arriving (front plate)
 *   b       x 7.9..11.1  y 0.0..3.4   same layout as a
 */
const COLS = 12
const ROWS = 9
const PAD = {
  a: { x: 0.3, y: 5.2 },
  table: { x: 4.1, y: 2.6 },
  b: { x: 7.9, y: 0 },
}

const STATE: Record<Actor['tone'], ShadeName> = {
  idle: 'neutral',
  queued: 'macro',
  run: 'stack',
  done: 'micro',
  lost: 'webapi',
}
const HITS: Record<Step['hits']['tone'], ShadeName> = { rest: 'micro', write: 'stack', lost: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { a, b, hits, mutex, stmt } = step
  const t = PAD.table
  const holders: Who[] = !mutex ? [] : mutex.mode === 'each' ? ['a', 'b'] : mutex.at ? [mutex.at] : []
  const freeMutex = mutex?.mode === 'shared' && !mutex.at

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`hits = ${hits.n}. ${a.pad}: ${a.label}. ${b.pad}: ${b.label}.${
        mutex ? (mutex.mode === 'each' ? ' Each server holds its own mutex.' : ` Mutex: ${mutex.at ?? 'free'}.`) : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PAD.a.x} y={PAD.a.y} w={3.2} d={3.4} tone="macro" label={a.pad} active={a.tone === 'run'} />
      <IsoPad x={t.x} y={t.y} w={3.2} d={4} tone="micro" label="hits" active />
      <IsoPad x={PAD.b.x} y={PAD.b.y} w={3.2} d={3.4} tone="macro" label={b.pad} active={b.tone === 'run'} />

      {/* Back to front: b, the table, then a. */}
      <Side who="b" actor={step.b} holds={holders.includes('b')} each={mutex?.mode === 'each'} />

      <IsoBlock
        at={{ x: t.x + 0.4, y: t.y + 1, z: 0 }}
        w={2.4}
        d={1.2}
        h={0.6}
        tone={HITS[hits.tone]}
        label={`n = ${hits.n}`}
        active={hits.tone === 'write'}
      />
      {hits.tone === 'lost' && <IsoRing cx={t.x + 1.6} cy={t.y + 1.6} r={1.3} spinning={false} tone="alert" />}

      <AnimatePresence>
        {freeMutex && (
          <IsoBlock
            key="mutex-free"
            at={{ x: t.x + 0.9, y: t.y + 2.4, z: 0 }}
            w={1.3}
            d={0.6}
            h={0.4}
            tone="neutral"
            label="free"
            enterFrom={{ x: 3.8, y: -2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {stmt && (
          <IsoBlock
            key={stmt.id}
            at={{ x: t.x + 0.2, y: t.y + 3.1, z: 0 }}
            w={2.8}
            d={0.7}
            h={0.2}
            tone="stack"
            label={stmt.label}
            labelOn="top"
            enterFrom={
              stmt.by === 'a'
                ? { x: -3.8, y: 2.6, z: 0.6 }
                : stmt.by === 'b'
                  ? { x: 3.8, y: -2.6, z: 0.6 }
                  : { x: 0, y: 1, z: 0.6 }
            }
            exitTo={{ x: 0, y: -1, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      <Side who="a" actor={step.a} holds={holders.includes('a')} each={mutex?.mode === 'each'} />
    </svg>
  )
}

function Side({ who, actor, holds, each }: { who: Who; actor: Actor; holds: boolean; each: boolean }) {
  const p = PAD[who]
  return (
    <>
      <AnimatePresence>
        {holds && (
          <IsoBlock
            /* The shared mutex keeps one id so it flies between a, b and the table; per-server mutexes get their own. */
            key={each ? `mutex-${who}` : 'mutex'}
            at={{ x: p.x + 0.2, y: p.y + 0.2, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.25}
            tone="macro"
            label="mutex"
            labelOn="top"
            active
            enterFrom={
              each ? { x: 0, y: 0, z: 1 } : who === 'a' ? { x: 3.8, y: -2.6, z: 0.6 } : { x: -3.8, y: 2.6, z: 0.6 }
            }
            exitTo={
              each ? { x: 0, y: 0, z: 1 } : who === 'a' ? { x: 3.8, y: -2.6, z: 0.6 } : { x: -3.8, y: 2.6, z: 0.6 }
            }
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {actor.read !== undefined && (
          <IsoBlock
            key={`${who}-read-${actor.read}`}
            at={{ x: p.x + 0.2, y: p.y + 1.2, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.25}
            tone="macro"
            label={`read ${actor.read}`}
            labelOn="top"
            enterFrom={who === 'a' ? { x: 3.8, y: -2.6, z: 1 } : { x: -3.8, y: 2.6, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: p.x + 0.2, y: p.y + 2.3, z: 0 }}
        w={2.8}
        d={0.7}
        h={0.15}
        tone={STATE[actor.tone]}
        label={actor.label}
        labelOn="top"
        active={actor.tone === 'run'}
      />
    </>
  )
}
