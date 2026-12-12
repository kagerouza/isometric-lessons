import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { FLOOR_TEXT_X, IsoBlock, IsoGrid, IsoPad, shades, toIso, viewBoxFor, type ShadeName } from '../../../iso'
import type { PartId, Step } from './steps'

/*
 * Floor plan (world units), 9 × 10. The page seen from above at the back, its formatting contexts in front.
 *
 *   page        x 0.2..8.6,  y 0.2..6.6   page px map to x = 0.4 + px / 40 and y = 0.4 + px / 25; only the
 *                                          left 320 px of the 800 px page fit, wider boxes run off the edge
 *     box       x 0.4..8.4,  y 0.4..1.2 (20 px tall) or 0.4..4.4 (100 px, once it contains the float)
 *     float     x 0.4..2.9,  y 0.4..4.4   one level up: floats paint above in-flow block backgrounds
 *     chips     x 2.9..5.9,  y 0.4..1.2   one level up, beside the float
 *     next      40 px tall, under box; full width, or x 2.9..8.4 beside the float when it is a BFC
 *   contexts    x 0.2..8.6,  y 7.4..9.4   up to three plates: the formatting contexts in play
 *
 * Plate labels are drawn on the floor to the right of the float and chips (box at x 6.1, next at x 3.1) so nothing covers them.
 */
const COLS = 9
const ROWS = 10
const X = (px: number) => Math.min(8.4, 0.4 + px / 40)
const Y = (px: number) => 0.4 + px / 25
const FLAT_H = 0.1
const UP_H = 0.14
const spring = { type: 'spring', stiffness: 260, damping: 26, mass: 0.9 } as const

function FloorLabel({ x, y, z, text, ink }: { x: number; y: number; z: number; text: string; ink: string }) {
  const reduce = useReducedMotion()
  const p = toIso({ x, y, z })
  return (
    <motion.g initial={false} animate={{ x: p.sx, y: p.sy }} transition={reduce ? { duration: 0 } : spring}>
      <text
        transform={FLOOR_TEXT_X}
        fill={ink}
        fontFamily="var(--font-mono)"
        fontSize={11.5}
        fontWeight={600}
        dominantBaseline="central"
      >
        {text}
      </text>
    </motion.g>
  )
}

export function Scene({ step }: { step: Step }) {
  const { boxH, next, boxBfc, nextBfc, tones, ctx } = step
  const tone = (id: PartId): ShadeName =>
    tones[id] ?? ((id === 'box' && boxBfc) || (id === 'next' && nextBfc) ? 'macro' : 'neutral')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`box is ${boxH} px tall; next is at x ${next.x}, y ${next.y}, ${next.w} px wide. Contexts: ${ctx
        .map((c) => c.label)
        .join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={8.4} d={6.4} tone="neutral" label="page · left 320 px" />
      <IsoPad x={0.2} y={7.4} w={8.4} d={2} tone="macro" label="formatting contexts" />

      <IsoBlock key="page-box" at={{ x: X(0), y: Y(0), z: 0 }} w={X(800) - X(0)} d={boxH / 25} h={FLAT_H} tone={tone('box')} active={tones.box === 'stack'} />
      <IsoBlock
        key="page-next"
        at={{ x: X(next.x), y: Y(next.y), z: 0 }}
        w={X(next.x + next.w) - X(next.x)}
        d={40 / 25}
        h={FLAT_H}
        tone={tone('next')}
        active={tones.next === 'stack'}
      />
      <IsoBlock
        key="page-float"
        at={{ x: X(0), y: Y(0), z: FLAT_H }}
        w={100 / 40}
        d={4}
        h={UP_H}
        tone={tone('float')}
        label="float"
        labelOn="top"
        active={tones.float === 'stack'}
      />
      {[0, 1].map((i) => (
        <IsoBlock
          key={`page-chip-${i}`}
          at={{ x: X(100 + i * 60), y: Y(0), z: FLAT_H }}
          w={60 / 40}
          d={20 / 25}
          h={UP_H}
          tone={tone('chips')}
          label="chip"
          labelOn="top"
          active={tones.chips === 'stack'}
        />
      ))}

      <FloorLabel x={6.1} y={0.8} z={FLAT_H} text={`box · h ${boxH}`} ink={shades[tone('box')].ink} />
      <FloorLabel
        x={3.1}
        y={Y(next.y) + 0.8}
        z={FLAT_H}
        text={`next · x ${next.x} · w ${next.w}`}
        ink={shades[tone('next')].ink}
      />

      <AnimatePresence>
        {ctx.map((c, i) => (
          <IsoBlock
            key={`ctx-${c.id}`}
            at={{ x: 0.4 + i * 2.75, y: 7.6, z: 0 }}
            w={2.55}
            d={1.6}
            h={0.2}
            tone={c.tone}
            label={c.label}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
