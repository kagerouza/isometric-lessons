import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the JS thread
 * on the left, the gesture handler in the middle, the native side (touches coming in, the card on screen) on the right.
 *
 *   js       x 0.3..3.5   y 5.4..8.4   moves handled, renders, a block (w 2.8, ≤ 13 chars)
 *   gesture  x 4.1..7.7   y 2.8..7.0   PanResponder and what its move handler does (w 3.2, ≤ 15 chars)
 *   native   x 8.1..11.7  y 0.2..4.6   touches and the card (w 3.2); work for nothing and waiting moves get a ring
 */
const COLS = 12
const ROWS = 9
const JS = { x: 0.3, y: 5.4 }
const HANDLER = { x: 4.1, y: 2.8 }
const NATIVE = { x: 8.1, y: 0.2 }

const TONE: Record<Plate['state'], ShadeName> = {
  run: 'stack',
  held: 'macro',
  ok: 'micro',
  lost: 'webapi',
  off: 'neutral',
}
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }
const tall = (p: Plate) => (p.state === 'lost' ? 0.28 : 0.18)

export function Scene({ step }: { step: Step }) {
  const { js, handler, native } = step
  const lists = [
    { items: native, at: NATIVE, w: 3.2, gap: 0.88, first: 0.2 },
    { items: handler, at: HANDLER, w: 3.2, gap: 1.0, first: 0.4 },
    { items: js, at: JS, w: 2.8, gap: 0.76, first: 0.15 },
  ]
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`JS thread: ${js.map((p) => `${p.label} (${p.state})`).join(', ') || 'idle'}. Gesture: ${
        handler.map((p) => `${p.label} (${p.state})`).join(', ') || 'nothing'
      }. Native: ${native.map((p) => `${p.label} (${p.state})`).join(', ') || 'nothing yet'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={JS.x} y={JS.y} w={3.2} d={3} tone="macro" label="JS thread" active={js.length > 0} />
      <IsoPad x={HANDLER.x} y={HANDLER.y} w={3.6} d={4.2} tone="stack" label="gesture" active={handler.length > 0} />
      <IsoPad x={NATIVE.x} y={NATIVE.y} w={3.6} d={4.4} tone="micro" label="native" active={native.length > 0} />

      {/* Back to front: native, gesture, JS. Rings first, under the plates. */}
      {lists.map(({ items, at, w, gap, first }) =>
        items.map((p, i) =>
          p.state === 'lost' ? (
            <IsoRing
              key={`ring-${p.id}`}
              cx={at.x + 0.2 + w / 2}
              cy={at.y + first + i * gap + 0.35}
              r={0.8}
              spinning={false}
              tone="alert"
            />
          ) : null,
        ),
      )}
      {lists.map(({ items, at, w, gap, first }, k) => (
        <AnimatePresence key={k} mode="popLayout">
          {items.map((p, i) => (
            <IsoBlock
              key={p.id}
              at={{ x: at.x + 0.2, y: at.y + first + i * gap, z: 0 }}
              w={w}
              d={0.58}
              h={tall(p)}
              tone={TONE[p.state]}
              label={p.label}
              labelOn="top"
              active={p.state === 'run'}
              enterFrom={fromLeft}
              exitTo={lift}
            />
          ))}
        </AnimatePresence>
      ))}
    </svg>
  )
}
