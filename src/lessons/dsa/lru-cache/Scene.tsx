import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 11 × 7.
 *
 *   request   x 0.3..5.5,  y 0.3..1.5   the call arriving (a plate), and a key taken out by get() waiting to go back
 *   evicted   x 6.2..10.6, y 0.3..1.5   keys the cache dropped
 *   slots     x 0.3 + i × 1.45 (w 1.25), y 2.6..3.9   the Map's keys in iteration order, oldest at slot 0;
 *             in the array steps, the array's first four slots, a "…" slot, and slot 999
 *   counter   x 0.3..6.0,  y 5.0..5.9   size / cap, or slots touched
 *
 * Keys keep the id `k-<key>` and array values `v-<value>`, so a key flies from a slot to the back row and back.
 * The oldest key gets an arrow aimed at its right face, so it never covers the key printed on the front.
 */
const COLS = 11
const ROWS = 7
const PAD_X = (i: number) => 0.3 + i * 1.45
const SLOT_Y = 2.6
const BLOCK = { w: 1.05, d: 0.9, h: 0.7 }

export function Scene({ step }: { step: Step }) {
  const { row, pads, request, held, evicted, focus, hit, oldest, miss, shifted, over, counter } = step
  const isArray = pads.length > 4
  const idOf = (v: string) => (isArray ? `v-${v}` : `k-${v}`)

  const tone = (v: string): ShadeName => {
    if (v === hit) return 'micro'
    if (v === oldest) return 'webapi'
    if (shifted?.includes(v)) return 'webapi'
    if (v === focus) return 'stack'
    return 'macro'
  }

  const oldestAt = oldest ? row.indexOf(oldest) : -1

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`${isArray ? 'Array' : 'Map'} order: ${row.join(' ') || 'empty'}.${request ? ` Call: ${request}.` : ''}${
        miss ? ' Miss.' : ''
      }${evicted.length ? ` Evicted: ${evicted.join(' ')}.` : ''} ${counter}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={5.2} d={1.2} tone="neutral" label="request" active={!!request} />
      <IsoPad x={6.2} y={0.3} w={4.4} d={1.2} tone="neutral" label="evicted" active={evicted.length > 0 && !isArray} />

      {over && <IsoRing cx={PAD_X(3) + 0.62} cy={SLOT_Y + 0.65} r={0.95} spinning={false} tone="alert" />}

      {pads.map((p, i) => (
        <IsoPad
          key={`pad-${i}`}
          x={PAD_X(i)}
          y={SLOT_Y}
          w={1.25}
          d={1.3}
          tone={i === 3 && over ? 'webapi' : 'macro'}
          label={p}
          active={row[i] !== undefined && (row[i] === focus || row[i] === hit || row[i] === oldest)}
        />
      ))}

      <AnimatePresence>
        {request && (
          <motion.g key={`req-${request}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoBlock
              at={{ x: 0.5, y: 0.55, z: 0 }}
              w={3.6}
              d={0.75}
              h={0.3}
              tone={miss ? 'webapi' : 'stack'}
              label={request}
              labelOn="top"
            />
          </motion.g>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {[
          ...evicted.filter(() => !isArray).map((k, j) => ({ k, x: 6.45 + j * 1.25, y: 0.45, where: 'gone' as const })),
          ...(held ? [{ k: held, x: 4.3, y: 0.45, where: 'held' as const }] : []),
          ...row.map((k, i) => ({ k, x: PAD_X(i) + 0.1, y: SLOT_Y + 0.2, where: 'slot' as const })),
        ]
          .sort((a, b) => a.x + a.y - (b.x + b.y))
          .map((b) => (
            <IsoBlock
              key={idOf(b.k)}
              at={{ x: b.x, y: b.y, z: 0 }}
              w={BLOCK.w}
              d={BLOCK.d}
              h={b.where === 'gone' ? 0.3 : BLOCK.h}
              tone={b.where === 'gone' ? 'neutral' : tone(b.k)}
              label={b.k}
              active={b.k === focus || b.k === hit}
              enterFrom={{ x: 0, y: -1.5, z: 1.5 }}
              exitTo={{ x: 0, y: -1.5, z: 1.5 }}
            />
          ))}
      </AnimatePresence>

      <IsoBlock
        key="counter"
        at={{ x: 0.3, y: 5.0, z: 0 }}
        w={5.7}
        d={0.9}
        h={0.3}
        tone={over || counter.endsWith('1000') ? 'webapi' : 'neutral'}
        label={counter}
      />

      <AnimatePresence>
        {oldestAt >= 0 && (
          <IsoArrow
            key={`oldest-${oldest}`}
            from={{ x: PAD_X(oldestAt) + BLOCK.w + 1.4, y: SLOT_Y + 0.65, z: 0.35 }}
            to={{ x: PAD_X(oldestAt) + BLOCK.w + 0.15, y: SLOT_Y + 0.65, z: 0.35 }}
            color={shades.webapi.left}
            arc={0.9}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
