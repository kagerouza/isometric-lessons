import { AnimatePresence } from 'motion/react'
import { FLOOR_TEXT_Y, IsoBlock, IsoGrid, IsoPad, shades, toIso, viewBoxFor } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 11 × 7. Page x runs along world x, page y along world y, so every top-left corner
 * is a box's back corner. Not to scale.
 *
 *   viewport        x 0.2..6.2,  y 0.2..4.8    the window; label in front at y ≈ 5.35
 *     card rim      x 1.0..5.4,  y 1.0..3.6    the border box (slate)
 *     padding box   x 1.2..5.2,  y 1.2..3.4    sky when it is a containing block
 *     abs           corner at the padding box  (1.2, 1.2), raised a little
 *     fix           corner at the viewport     (0.2, 0.2), or at the padding box once captured (raised higher)
 *   sticky demo     scrollport x 6.8..10.2, y 3.2..5.2 (100 px = 2 units), label along its right edge
 *     .sec          x 7.0..10.0, 150 px = 3 units, slides back as .box scrolls (scrollTop / 50 units)
 *     .bar          x 8.3..9.9 (right of .sec's label), 20 px = 0.4 units, held at the scrollport's top edge but never past .sec's bottom
 *
 * Content above the scrollport (scrolled away) is drawn behind it, at the back of the floor, so it never
 * hides a label. abs and fix are small plates at the corner they measure from; when both sit at (50, 50),
 * fix floats above abs with a shallower plate so abs's label stays visible in front of it.
 */
const COLS = 11
const ROWS = 7
const PAD = { x: 1.2, y: 1.2 }
const VIEW = { x: 0.2, y: 0.2 }
const WIN = { x: 6.8, y: 3.2, w: 3.4, d: 2 }
const PX = 1 / 50
const SEC_D = 150 * PX
const BAR_D = 20 * PX

export function Scene({ step }: { step: Step }) {
  const { cardCb, transform, viewportCb, abs, fix, scroll, bar, scroller, secBounds } = step
  const secY = WIN.y - scroll * PX
  const barY = Math.min(Math.max(secY, WIN.y), secY + SEC_D - BAR_D)
  const fixAt = fix?.captured ? { ...PAD, z: 0.95 } : { ...VIEW, z: 0.25 }
  const edge = toIso({ x: WIN.x + WIN.w + 0.32, y: WIN.y + WIN.d - 0.1 })

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.8)}
      className="h-auto w-full"
      role="img"
      aria-label={`${abs ? 'abs at the card’s padding box corner. ' : ''}${
        fix ? `fix at the ${fix.captured ? 'card’s padding box corner' : 'viewport corner'}. ` : ''
      }.box scrolled ${scroll} px; the sticky bar is ${Math.round((barY - WIN.y) / PX)} px from its top.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.2} y={0.2} w={6} d={4.6} tone={viewportCb ? 'macro' : 'neutral'} label="viewport" active={viewportCb} />

      {/* the sticky demo, back to front: .sec and .bar slide back as .box scrolls */}
      <IsoPad x={WIN.x} y={WIN.y} w={WIN.w} d={WIN.d} tone={scroller ? 'macro' : 'neutral'} active={scroller} />
      <g transform={`translate(${edge.sx} ${edge.sy})`}>
        <text
          transform={FLOOR_TEXT_Y}
          fill={scroller ? shades.macro.left : shades.neutral.edge}
          fontFamily="var(--font-mono)"
          fontSize={11}
          fontWeight={600}
          letterSpacing="0.08em"
        >
          .BOX · SCROLLS
        </text>
      </g>
      <IsoBlock
        key="sticky-sec"
        at={{ x: 7, y: secY, z: 0 }}
        w={3}
        d={SEC_D}
        h={0.12}
        tone={secBounds ? 'macro' : 'neutral'}
        label=".sec"
        labelOn="top"
      />
      <IsoBlock
        key="sticky-bar"
        at={{ x: 8.3, y: barY, z: 0.12 }}
        w={1.6}
        d={BAR_D}
        h={0.14}
        tone={bar}
        label=".bar"
        labelOn="top"
        active={bar === 'stack'}
      />

      <IsoBlock key="card-rim" at={{ x: 1, y: 1, z: 0 }} w={4.4} d={2.6} h={0.1} tone="neutral" />
      <IsoBlock
        key="card-pad"
        at={{ x: PAD.x, y: PAD.y, z: 0.1 }}
        w={4}
        d={2.2}
        h={0.12}
        tone={cardCb ? 'macro' : 'neutral'}
        label={transform ? 'card · scale(1)' : 'card · padding box'}
        labelOn="top"
      />

      <AnimatePresence>
        {abs && (
          <IsoBlock
            key="pos-abs"
            at={{ ...PAD, z: 0.42 }}
            w={1.4}
            d={1.0}
            h={0.14}
            tone={abs}
            label="abs"
            labelOn="top"
            active={abs === 'stack'}
          />
        )}
        {fix && (
          <IsoBlock
            key="pos-fix"
            at={fixAt}
            w={1.4}
            d={0.45}
            h={0.14}
            tone={fix.tone}
            label="fix"
            labelOn="top"
            active={fix.tone === 'stack'}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
