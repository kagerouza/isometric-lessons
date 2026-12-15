import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { BoxId, Step } from './steps'

/*
 * Floor plan (world units), 12 × 8. The page on the left, seen from above: each box is a thin plate, top of the page
 * at the back. The three metrics and the main thread on the right.
 *
 *   page pad        x 0.3..5.5,  y 0.3..7.7
 *     h1            x 0.6..5.2,  y 0.6..1.3
 *     banner        x 0.6..5.2,  y 1.5..2.7   only once the late news arrives
 *     story         x 0.6..5.2,  y 1.5..3.5   moves to y 2.9 when the banner pushes it down
 *     ad slot       x 0.6..5.2,  y 3.7..4.6   (5.1..6.0 after the shift); reserved, so filling it moves nothing
 *     button        x 0.6..2.6,  y 4.8..5.4   (6.2..6.8 after the shift)
 *   metrics         x 6.2..11.6, y 0.6 / 1.7 / 2.8   LCP, CLS, INP (model)
 *   main thread     x 6.0..11.7, y 4.2..6.4
 *     like() task   x 6.3..9.7,  y 4.7..5.7
 *     frame         x 9.9..11.4, y 4.7..5.7
 */
const COLS = 12
const ROWS = 8
const PLATE_H = 0.2
const SHIFT = 1.4

const BOX: Record<BoxId, { y: number; d: number; w: number; label: string }> = {
  h1: { y: 0.6, d: 0.7, w: 4.6, label: 'h1 · News' },
  banner: { y: 1.5, d: 1.2, w: 4.6, label: 'div · Late news' },
  story: { y: 1.5, d: 2.0, w: 4.6, label: 'div · story' },
  ad: { y: 3.7, d: 0.9, w: 4.6, label: 'ad slot · empty' },
  button: { y: 4.8, d: 0.6, w: 2.0, label: 'like' },
}
const MOVES: BoxId[] = ['story', 'ad', 'button']

export function Scene({ step }: { step: Step }) {
  const { banner, adFilled, focus, shifted, lcp, metrics, lane, click } = step
  const tone = (id: BoxId): ShadeName =>
    focus.includes(id)
      ? 'stack'
      : shifted.includes(id)
        ? 'webapi'
        : lcp === id
          ? 'micro'
          : id === 'ad' && !adFilled
            ? 'macro'
            : 'neutral'
  const boxes = (Object.keys(BOX) as BoxId[]).filter((id) => id !== 'banner' || banner)
  const yOf = (id: BoxId) => BOX[id].y + (banner && MOVES.includes(id) ? SHIFT : 0)
  const label = (id: BoxId) => (id === 'ad' && adFilled ? 'ad slot · ad' : BOX[id].label)
  const rows = [metrics.lcp, metrics.cls, metrics.inp]

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`Page with ${boxes.join(', ')}.${shifted.length ? ` Shifted: ${shifted.join(', ')}.` : ''} ${rows
        .map((m) => m.label)
        .join('; ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={5.2} d={7.4} tone="neutral" label="page · 800 × 600" />
      <IsoPad x={6.0} y={4.2} w={5.7} d={2.2} tone="macro" label="main thread" active={!!lane.task} />

      <AnimatePresence>
        {boxes.map((id) => (
          <IsoBlock
            key={`box-${id}`}
            at={{ x: 0.6, y: yOf(id), z: 0 }}
            w={BOX[id].w}
            d={BOX[id].d}
            h={PLATE_H}
            tone={tone(id)}
            label={label(id)}
            labelOn="top"
            active={focus.includes(id)}
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      {rows.map((m, i) => (
        <IsoBlock
          key={`metric-${i}`}
          at={{ x: 6.2, y: 0.6 + i * 1.1, z: 0 }}
          w={5.4}
          d={0.8}
          h={0.25}
          tone={m.tone}
          label={m.label}
          labelOn="top"
        />
      ))}

      <AnimatePresence>
        {lane.task && (
          <IsoBlock
            key="lane-task"
            at={{ x: 6.3, y: 4.7, z: 0 }}
            w={3.4}
            d={1.0}
            h={0.5}
            tone={lane.task}
            label="like() 250 ms"
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
        {lane.frame && (
          <IsoBlock
            key="lane-frame"
            at={{ x: 9.9, y: 4.7, z: 0 }}
            w={1.5}
            d={1.0}
            h={0.5}
            tone={lane.frame}
            label="frame"
            active
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {click && (
          <IsoArrow
            key="click"
            from={{ x: 2.6, y: yOf('button') + 0.3, z: PLATE_H }}
            to={{ x: 9.75, y: 5.2, z: 0.25 }}
            color={shades.stack.left}
            arc={1.6}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
