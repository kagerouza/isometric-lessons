import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the streams your
 * code asks for on the left, the chunks arriving from the model in the middle, what your handler makes of them on the right.
 *
 *   requests x 0.3..3.5   y 5.4..8.6   text reply, JSON reply, raw bytes
 *   chunks   x 4.1..7.7   y 2.8..6.2   up to three chunks, labelled with their fake arrival time
 *   screen   x 8.1..11.7  y 0.2..3.6   up to three plates: the rendered text, parse results, decoded text
 */
const COLS = 12
const ROWS = 9
const REQS = { x: 0.3, y: 5.4 }
const CHUNKS = { x: 4.1, y: 2.8 }
const SCREEN = { x: 8.1, y: 0.2 }
const ROW = 0.95

const TONE: Record<Plate['state'], ShadeName> = {
  focus: 'stack',
  held: 'macro',
  ok: 'micro',
  bad: 'webapi',
  idle: 'neutral',
}
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }

export function Scene({ step }: { step: Step }) {
  const { requests, chunks, screen } = step
  const bad = screen.filter((p) => p.state === 'bad').length
  const names = (ps: Plate[]) => ps.map((p) => p.label).join(' | ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Requests: ${names(requests)}. Chunks: ${names(chunks)}. Handler result: ${names(screen)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={REQS.x} y={REQS.y} w={3.2} d={3.2} tone="macro" label="your code" />
      <IsoPad x={CHUNKS.x} y={CHUNKS.y} w={3.6} d={3.4} tone="stack" label="stream" active={chunks.some((ch) => ch.state === 'focus')} />
      <IsoPad x={SCREEN.x} y={SCREEN.y} w={3.6} d={3.4} tone="micro" label="handler" active={screen.length > 0} />

      {/* Back to front: the handler's result, the chunks, then the requests. A ring marks thrown or garbled output. */}
      {bad > 0 && (
        <IsoRing cx={SCREEN.x + 1.8} cy={SCREEN.y + 0.4 + (bad * ROW) / 2} r={1.6 + bad * 0.3} spinning={false} tone="alert" />
      )}
      <AnimatePresence mode="popLayout">
        {screen.map((p, i) => (
          <IsoBlock
            key={p.id}
            at={{ x: SCREEN.x + 0.2, y: SCREEN.y + 0.4 + i * ROW, z: 0 }}
            w={3.2}
            d={0.75}
            h={p.state === 'bad' ? 0.3 : 0.2}
            tone={TONE[p.state]}
            label={p.label}
            labelOn="top"
            active={p.state === 'focus'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {chunks.map((ch, i) => (
          <IsoBlock
            key={ch.id}
            at={{ x: CHUNKS.x + 0.2, y: CHUNKS.y + 0.4 + i * ROW, z: 0 }}
            w={3.2}
            d={0.75}
            h={0.25}
            tone={TONE[ch.state]}
            label={ch.label}
            labelOn="top"
            active={ch.state === 'focus'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      {requests.map((p, i) => (
        <IsoBlock
          key={p.id}
          at={{ x: REQS.x + 0.2, y: REQS.y + 0.4 + i * ROW, z: 0 }}
          w={2.8}
          d={0.75}
          h={0.2}
          tone={TONE[p.state]}
          label={p.label}
          labelOn="top"
          active={p.state === 'focus'}
        />
      ))}
    </svg>
  )
}
