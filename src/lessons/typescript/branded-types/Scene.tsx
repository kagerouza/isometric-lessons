import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Col, ColState, Step } from './steps'

/*
 * Floor plan (world units). Three strings sit level on screen on the floor's anti-diagonal:
 * a plain string, a UserId and an OrderId. A branded string carries a thin tag plate on top
 * (its __brand). The plate behind the row names what the current line checks.
 *
 *   gate plate   centre (2.6, 0.9), w 5
 *   strings      raw (3.4, 7.0) · user (5.6, 4.8) · order (7.8, 2.6), each 2.4 × 1.4 × 0.8
 *   brand tag    2.0 × 1.0 × 0.3, centred on top of its string (z 0.8)
 */
const COLS = 9.4
const ROWS = 8.2
const BLOCK = { w: 2.4, d: 1.4, h: 0.8 }
const TAG = { w: 2.0, d: 1.0, h: 0.3 }
const PLATE = { w: 5, d: 1.2, h: 0.25 }

const CENTRE: Record<Col, { x: number; y: number }> = {
  raw: { x: 3.4, y: 7.0 },
  user: { x: 5.6, y: 4.8 },
  order: { x: 7.8, y: 2.6 },
}
const GATE = { x: 2.6, y: 0.9 }
const BRAND: Record<Col, string | null> = { raw: null, user: 'UserId', order: 'OrderId' }
const ORDER: Col[] = ['order', 'user', 'raw']

const toneOf: Record<ColState, ShadeName> = {
  hidden: 'neutral',
  type: 'macro',
  focus: 'stack',
  ok: 'micro',
  error: 'webapi',
  runtime: 'micro',
}

const corner = (c: { x: number; y: number }, s: { w: number; d: number }, z = 0) => ({
  x: c.x - s.w / 2,
  y: c.y - s.d / 2,
  z,
})

export function Scene({ step }: { step: Step }) {
  const { cols } = step
  const shown = ORDER.filter((c) => cols[c].state !== 'hidden')
  const linked = shown.filter((c) => ['focus', 'ok', 'error'].includes(cols[c].state))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Checking ${step.gate}. ${shown
        .map((c) => `${cols[c].label}${BRAND[c] ? ` (${BRAND[c]})` : ''}: ${cols[c].state}`)
        .join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {ORDER.map((c) => (
        <IsoPad key={`slot-${c}`} {...corner(CENTRE[c], BLOCK)} w={BLOCK.w} d={BLOCK.d} tone="neutral" />
      ))}

      <AnimatePresence>
        {linked.map((c) => {
          const st = cols[c].state
          return (
            <IsoLink
              key={`link-${c}`}
              from={{ ...GATE, z: 0 }}
              to={{ ...CENTRE[c], z: 0 }}
              color={shades[toneOf[st]].top}
              active={st === 'focus'}
            />
          )
        })}
      </AnimatePresence>

      <IsoBlock
        at={corner(GATE, PLATE)}
        {...PLATE}
        tone={step.gate === 'runtime' ? 'micro' : 'neutral'}
        label={step.gate}
        labelOn="top"
      />

      <AnimatePresence>
        {shown.flatMap((c) => {
          const { state, label } = cols[c]
          const brand = BRAND[c]
          const items = [
            <IsoBlock
              key={`str-${c}`}
              at={corner(CENTRE[c], BLOCK)}
              {...BLOCK}
              tone={toneOf[state]}
              label={label}
              active={state === 'focus' || state === 'error'}
            />,
          ]
          if (brand) {
            const erased = state === 'runtime'
            items.push(
              <IsoBlock
                key={`tag-${c}`}
                at={corner(CENTRE[c], TAG, BLOCK.h)}
                {...TAG}
                tone={erased ? 'neutral' : toneOf[state]}
                label={erased ? 'erased' : brand}
                labelOn="top"
              />,
            )
          }
          return items
        })}
      </AnimatePresence>
    </svg>
  )
}
