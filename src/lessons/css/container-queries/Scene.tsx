import { AnimatePresence, motion } from 'motion/react'
import { FLOOR_TEXT_X, IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, toIso, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 8 × 7. One world unit along x = 100 CSS px of width.
 *
 *   @container pad   x 0.4..7.8, y 0.2..1.45  the query (min-width: 400px), on the back row: a ruler of widths
 *     < 400px        x 0.6..4.6, y 0.65..1.35
 *     ≥ 400px        x 4.6..7.6, y 0.65..1.35  turns green when the query matches
 *     marker         x 0.6 + width/100, y 0.25  a thin post at card's current width, just behind the ruler
 *                                             so it rises away from the ruler labels
 *   card             x 0.6.., y 2.4..4.8      its width is its used width: 3, 0 (a sliver) or 5 units
 *     media          x 0.6..3.6, y 2.7..3.7   always 300 px, lying on top of card; overflows when card is 0
 *   card's caption   x 0.75..~4.4, y ≈ 5.3     floor text: width and where it came from
 *   row              x 5.0..7.6, y 5.9..6.9   row's computed display, the result of the query
 */
const COLS = 8
const ROWS = 7
const X0 = 0.6
const CARD = { y: 2.4, d: 2.4, h: 0.12 }
const MEDIA = { y: 2.7, d: 1.0, h: 0.18 }
const ROW = { x: 5.0, y: 5.9, d: 1.0, h: 0.2 }

const SOURCE: Record<Step['sizedBy'], string> = {
  contents: 'by contents',
  nothing: 'contained',
  outside: 'from outside',
}

export function Scene({ step }: { step: Step }) {
  const { card, container, display, focus, asking, sizedBy } = step
  const cardW = Math.max(card / 100, 0.14)
  const markerX = X0 + card / 100
  const matched = container && display === 'flex'

  const cardTone: ShadeName = focus === 'card' ? 'stack' : container ? 'macro' : 'neutral'
  const mediaTone: ShadeName = container ? 'webapi' : focus === 'media' ? 'stack' : 'neutral'
  const rowTone: ShadeName = display === 'flex' ? 'micro' : focus === 'row' ? 'stack' : 'neutral'
  const captionInk = cardTone === 'neutral' ? shades.neutral.edge : shades[cardTone].left
  const captionAt = toIso({ x: X0 + 0.15, y: CARD.y + CARD.d + 0.55 })

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`card is ${card}px wide (${SOURCE[sizedBy]})${
        container ? ', a query container' : ', not a container'
      }. row is display: ${display}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.4} y={0.2} w={7.4} d={1.25} tone="macro" label="@container" active={asking} />

      <AnimatePresence>
        {container && (
          <IsoBlock
            key="ruler-marker"
            at={{ x: markerX - 0.08, y: 0.25, z: 0 }}
            w={0.16}
            d={0.16}
            h={0.55}
            tone={asking ? 'stack' : 'macro'}
            active={asking}
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>

      <IsoBlock key="ruler-lo" at={{ x: X0, y: 0.65, z: 0 }} w={4} d={0.7} h={0.06} tone="neutral" label="< 400px · block" labelOn="top" />
      <IsoBlock
        key="ruler-hi"
        at={{ x: 4.6, y: 0.65, z: 0 }}
        w={3}
        d={0.7}
        h={0.06}
        tone={matched ? 'micro' : 'neutral'}
        label="≥ 400px · flex"
        labelOn="top"
      />

      <IsoBlock key="page-card" at={{ x: X0, y: CARD.y, z: 0 }} w={cardW} d={CARD.d} h={CARD.h} tone={cardTone} active={focus === 'card'} />
      <IsoBlock
        key="page-media"
        at={{ x: X0, y: MEDIA.y, z: CARD.h }}
        w={3}
        d={MEDIA.d}
        h={MEDIA.h}
        tone={mediaTone}
        label="media · 300px"
        labelOn="top"
        active={focus === 'media'}
      />

      <g transform={`translate(${captionAt.sx} ${captionAt.sy})`}>
        <motion.text
          key={`${card}-${sizedBy}`}
          transform={FLOOR_TEXT_X}
          fill={captionInk}
          fontFamily="var(--font-mono)"
          fontSize={11.5}
          fontWeight={600}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {`card ${card}px · ${SOURCE[sizedBy]}`}
        </motion.text>
      </g>

      <IsoBlock
        key="result-row"
        at={{ x: ROW.x, y: ROW.y, z: 0 }}
        w={2.6}
        d={ROW.d}
        h={ROW.h}
        tone={rowTone}
        label={`row · ${display}`}
        labelOn="top"
        active={focus === 'row'}
      />

      <AnimatePresence>
        {asking && (
          <IsoArrow
            key={`ask-${card}`}
            from={{ x: ROW.x + 1.3, y: ROW.y, z: ROW.h }}
            to={{ x: markerX, y: 0.33, z: 0.6 }}
            color={shades.stack.left}
            arc={2.6}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
