import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Piece, Step } from './steps'

/*
 * Floor plan (world units), 13 × 10. Three pads step to the right and back so they read nearly level on screen: the
 * build context on the left, the Dockerfile in the middle (one plate per line, coloured by what the layer cache did),
 * the image that comes out on the right.
 *
 *   context     x 0.3..3.5   y 6.0..9.6   up to 3 file plates (w 2.8), 1.0 apart
 *   Dockerfile  x 4.1..8.5   y 3.2..9.6   up to 6 line plates (w 4.0), 1.0 apart
 *   image       x 9.1..12.7  y 0.4..4.8   up to 2 plates (w 3.2), 1.1 apart
 * Wasted and leaked plates get a ring, drawn before the plates.
 */
const COLS = 13
const ROWS = 10
const CTX = { x: 0.3, y: 6.0 }
const DF = { x: 4.1, y: 3.2 }
const IMG = { x: 9.1, y: 0.4 }

const TONE: Record<Piece['state'], ShadeName> = {
  run: 'stack',
  rest: 'macro',
  good: 'micro',
  bad: 'webapi',
  off: 'neutral',
}
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }
const describe = (ps: Piece[]) => ps.map((p) => `${p.label} (${p.state})`).join(', ') || 'empty'

export function Scene({ step }: { step: Step }) {
  const { files, lines, image } = step
  const lists = [
    { items: image, at: IMG, w: 3.2, gap: 1.1, first: 0.4 },
    { items: lines, at: DF, w: 4.0, gap: 1.0, first: 0.35 },
    { items: files, at: CTX, w: 2.8, gap: 1.0, first: 0.4 },
  ]
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Build context: ${describe(files)}. Dockerfile: ${describe(lines)}. Image: ${describe(image)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={CTX.x} y={CTX.y} w={3.2} d={3.6} tone="macro" label="build context" active={files.some((f) => f.state === 'run')} />
      <IsoPad x={DF.x} y={DF.y} w={4.4} d={6.4} tone="stack" label="Dockerfile" active={lines.some((l) => l.state === 'run')} />
      <IsoPad x={IMG.x} y={IMG.y} w={3.6} d={4.4} tone="micro" label="image" active={image.length > 0} />

      {/* Back to front: image, Dockerfile, context. Rings first, under the plates. */}
      {lists.map(({ items, at, w, gap, first }) =>
        items.map((p, i) =>
          p.state === 'bad' ? (
            <IsoRing
              key={`ring-${p.id}`}
              cx={at.x + 0.2 + w / 2}
              cy={at.y + first + i * gap + 0.38}
              r={w > 3.5 ? 1.1 : 0.9}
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
              d={0.75}
              h={p.state === 'bad' ? 0.35 : 0.2}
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
