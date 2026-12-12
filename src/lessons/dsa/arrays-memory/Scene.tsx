import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 10 × 6.
 *
 *   new value      x 0.3..1.6,  y 0.2..1.4   a value waiting to be written (a, while the others shift)
 *   slots          x 0.3 + i × 1.5 (w 1.3), y 1.9..3.3   six memory slots, index printed on the floor;
 *                                            slots below mem.length are sky, the rest slate
 *   counters       x 0.3..5.3,  y 4.3..5.3   length and moves
 *   address        x 5.8..9.4,  y 4.3..5.3   the arithmetic behind mem[i], on the read step
 *
 * Value blocks keep the id `val-<value>`, so a shift slides the same block one slot along.
 */
const COLS = 10
const ROWS = 6
const SLOTS = 6
const PAD_X = (i: number) => 0.3 + i * 1.5
const SLOT_Y = 1.9
const VAL = { w: 1.1, d: 0.9, h: 0.7 }

export function Scene({ step }: { step: Step }) {
  const { slots, waiting, length, moves, focus, moving, read } = step
  const readId = read === undefined ? undefined : Object.keys(slots).find((k) => slots[k] === read)

  const tone = (id: string): ShadeName =>
    id === readId ? 'micro' : id === moving ? 'webapi' : id === focus ? 'stack' : 'macro'

  const placed = [
    ...(waiting ? [{ id: waiting, x: 0.4, y: 0.35 }] : []),
    ...Object.entries(slots).map(([id, i]) => ({ id, x: PAD_X(i) + 0.1, y: SLOT_Y + 0.25 })),
  ].sort((a, b) => a.x + a.y - (b.x + b.y))
  const readAt = read === undefined ? undefined : { x: PAD_X(read) + 0.1, y: SLOT_Y + 0.25 }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Slots: ${Array.from({ length: SLOTS }, (_, i) => `${i}: ${Object.keys(slots).find((k) => slots[k] === i) ?? 'empty'}`).join(', ')}. length ${length}, moves ${moves}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.2} w={1.3} d={1.2} tone="neutral" label="new value" active={!!waiting} />

      {Array.from({ length: SLOTS }, (_, i) => (
        <IsoPad
          key={`slot-${i}`}
          x={PAD_X(i)}
          y={SLOT_Y}
          w={1.3}
          d={1.4}
          tone={i < length ? 'macro' : 'neutral'}
          label={String(i)}
          active={i === read || (moving !== undefined && slots[moving] === i)}
        />
      ))}

      <AnimatePresence>
        {placed.map((p) => (
          <IsoBlock
            key={`val-${p.id}`}
            at={{ x: p.x, y: p.y, z: 0 }}
            w={VAL.w}
            d={VAL.d}
            h={VAL.h}
            tone={tone(p.id)}
            label={p.id}
            active={p.id === focus || p.id === moving || p.id === readId}
            exitTo={{ x: 0, y: 0, z: 2.5 }}
          />
        ))}
      </AnimatePresence>

      <IsoBlock
        key="counters"
        at={{ x: 0.3, y: 4.3, z: 0 }}
        w={5}
        d={1}
        h={0.35}
        tone={moves > 0 ? 'webapi' : 'neutral'}
        label={`length ${length} · moves ${moves}`}
      />

      <AnimatePresence>
        {readAt && (
          <IsoBlock
            key="address"
            at={{ x: 5.8, y: 4.3, z: 0 }}
            w={3.6}
            d={1}
            h={0.35}
            tone="micro"
            label={`start + ${read} × size`}
          />
        )}
        {readAt && (
          <IsoArrow
            key="read-arrow"
            from={{ x: readAt.x + VAL.w + 1.5, y: readAt.y + VAL.d / 2, z: VAL.h / 2 }}
            to={{ x: readAt.x + VAL.w + 0.05, y: readAt.y + VAL.d / 2, z: VAL.h / 2 }}
            color={shades.micro.left}
            arc={0.6}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
