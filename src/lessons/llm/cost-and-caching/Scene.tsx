import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the request your
 * code sends on the left (in prefix order, back to front: tools, system, messages), the prompt cache in the middle, and
 * the prices, usage or bill per 1,000 requests on the right.
 *
 *   request  x 0.3..3.5   y 5.4..8.6   up to four thin plates, the prefix order read back to front
 *   cache    x 4.1..7.7   y 2.8..5.8   one plate: what the cache did
 *   bill     x 8.1..11.7  y 0.2..5.2   up to four plates
 */
const COLS = 12
const ROWS = 9
const REQUEST = { x: 0.3, y: 5.4 }
const CACHE = { x: 4.1, y: 2.8 }
const BILL = { x: 8.1, y: 0.2 }

const TONE: Record<Plate['state'], ShadeName> = {
  focus: 'stack',
  held: 'macro',
  ok: 'micro',
  cost: 'webapi',
  idle: 'neutral',
}
const lift = { x: 0, y: 0, z: 1 }

const requestAt = (i: number) => ({ x: REQUEST.x + 0.2, y: REQUEST.y + 0.3 + i * 0.7, z: 0 })
const cacheAt = (i: number) => ({ x: CACHE.x + 0.2, y: CACHE.y + 1 + i * 1.2, z: 0 })
const billAt = (i: number) => ({ x: BILL.x + 0.1, y: BILL.y + 0.4 + i * 1.1, z: 0 })

export function Scene({ step }: { step: Step }) {
  const { request, cache, bill, ring } = step
  const ringAt = ring && { request: requestAt, cache: cacheAt, bill: billAt }[ring.pad](ring.row)
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Request: ${request.map((r) => r.label).join(', ') || 'none'}. Cache: ${
        cache.map((c) => c.label).join(', ') || 'empty'
      }. Bill: ${bill.map((b) => b.label).join(', ') || 'none'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={REQUEST.x} y={REQUEST.y} w={3.2} d={3.2} tone="macro" label="request" active={request.some((r) => r.state === 'focus')} />
      <IsoPad x={CACHE.x} y={CACHE.y} w={3.6} d={3} tone="stack" label="prompt cache" active={cache.some((c) => c.state === 'focus')} />
      <IsoPad x={BILL.x} y={BILL.y} w={3.6} d={5} tone="micro" label="bill · 1,000 calls" active={bill.length > 0} />

      {/* The ring first, then the plates back to front: bill, cache, request. */}
      {ringAt && <IsoRing cx={ringAt.x + 1.5} cy={ringAt.y + 0.35} r={1.6} spinning={false} tone="alert" />}
      <AnimatePresence mode="popLayout">
        {bill.map((b, i) => (
          <IsoBlock
            key={b.id}
            at={billAt(i)}
            w={3.4}
            d={0.8}
            h={b.state === 'cost' || b.state === 'ok' ? 0.35 : 0.2}
            tone={TONE[b.state]}
            label={b.label}
            labelOn="top"
            active={b.state === 'focus'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {cache.map((c, i) => (
          <IsoBlock
            key={c.id}
            at={cacheAt(i)}
            w={3.2}
            d={0.9}
            h={0.3}
            tone={TONE[c.state]}
            label={c.label}
            labelOn="top"
            active={c.state === 'focus'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {request.map((r, i) => (
          <IsoBlock
            key={r.id}
            at={requestAt(i)}
            w={2.8}
            d={0.6}
            h={0.2}
            tone={TONE[r.state]}
            label={r.label}
            labelOn="top"
            active={r.state === 'focus'}
            enterFrom={{ x: 0, y: 1, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
