import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: JS (the OS and
 * the keyboard listeners) on the left, the KeyboardAvoidingView in the middle, the native side (the view on screen and
 * the keyboard) on the right.
 *
 *   js       x 0.3..3.5   y 5.4..8.4   Platform.OS and the listeners (w 2.8, ≤ 13 chars)
 *   kav      x 4.1..7.7   y 2.8..7.0   behavior per platform, frame, padding (w 3.2, ≤ 15 chars)
 *   native   x 8.1..11.7  y 0.2..4.6   the view, the keyboard, the input (w 3.2); anything covered gets a ring
 */
const COLS = 12
const ROWS = 9
const JS = { x: 0.3, y: 5.4 }
const KAV = { x: 4.1, y: 2.8 }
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
  const { js, kav, native } = step
  const lists = [
    { items: native, at: NATIVE, w: 3.2, gap: 0.88, first: 0.2 },
    { items: kav, at: KAV, w: 3.2, gap: 1.0, first: 0.4 },
    { items: js, at: JS, w: 2.8, gap: 0.76, first: 0.15 },
  ]
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`JS: ${js.map((p) => `${p.label} (${p.state})`).join(', ') || 'idle'}. KeyboardAvoidingView: ${
        kav.map((p) => `${p.label} (${p.state})`).join(', ') || 'nothing'
      }. Native: ${native.map((p) => `${p.label} (${p.state})`).join(', ') || 'nothing yet'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={JS.x} y={JS.y} w={3.2} d={3} tone="macro" label="JS" active={js.length > 0} />
      <IsoPad x={KAV.x} y={KAV.y} w={3.6} d={4.2} tone="stack" label="KeyboardAvoidingView" active={kav.length > 0} />
      <IsoPad x={NATIVE.x} y={NATIVE.y} w={3.6} d={4.4} tone="micro" label="native" active={native.length > 0} />

      {/* Back to front: native, KeyboardAvoidingView, JS. Rings first, under the plates. */}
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
