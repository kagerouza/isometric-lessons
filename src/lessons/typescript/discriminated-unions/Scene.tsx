import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step, Variant, VariantState } from './steps'

/*
 * Floor plan (world units). The three variants of Shape sit level on screen (the floor's
 * anti-diagonal); the plate behind them shows s at the current line. A variant handled by a
 * return moves forward (+1.8, +1.8) and leaves an empty slot behind.
 *
 *   s plate     centre (2.8, 1.4), w 5
 *   variants    circle (2.8, 7.4) · square (5.6, 4.6) · tri (8.4, 1.8)     w 3, d 1.6
 *   handled     each variant's centre + (1.8, 1.8)
 */
const COLS = 11.8
const ROWS = 10.2
const BLOCK = { w: 3, d: 1.6, h: 0.8 }
const DONE = { w: 3, d: 1.6, h: 0.3 }
const PLATE = { w: 5, d: 1.2, h: 0.25 }
const SHIFT = 1.8

const CENTRE: Record<Variant, { x: number; y: number }> = {
  circle: { x: 2.8, y: 7.4 },
  square: { x: 5.6, y: 4.6 },
  tri: { x: 8.4, y: 1.8 },
}
const S_CENTRE = { x: 2.8, y: 1.4 }
const LABEL: Record<Variant, string> = { circle: 'circle · r', square: 'square · side', tri: 'tri · base h' }
const VARIANTS: Variant[] = ['tri', 'square', 'circle']

const toneOf: Record<VariantState, ShadeName> = {
  in: 'macro',
  focus: 'stack',
  out: 'neutral',
  done: 'micro',
  error: 'webapi',
}

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })
const doneCentre = (v: Variant) => ({ x: CENTRE[v].x + SHIFT, y: CENTRE[v].y + SHIFT })

export function Scene({ step }: { step: Step }) {
  const { variants } = step
  const live = VARIANTS.filter((v) => variants[v] !== 'done' && variants[v] !== 'out')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${step.plate}. ${VARIANTS.map((v) => `${v}: ${variants[v]}`).join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Empty slots stay visible, so a handled variant leaves a hole in the union. */}
      {VARIANTS.map((v) => (
        <IsoPad key={`slot-${v}`} {...corner(CENTRE[v], BLOCK)} w={BLOCK.w} d={BLOCK.d} tone="neutral" />
      ))}

      {/* "s can be this": links from the plate to the variants still in s's type here. */}
      <AnimatePresence>
        {live.map((v) => (
          <IsoLink
            key={`link-${v}`}
            from={{ ...S_CENTRE, z: 0 }}
            to={{ ...CENTRE[v], z: 0 }}
            color={variants[v] === 'focus' ? shades.stack.top : variants[v] === 'error' ? shades.webapi.top : shades.macro.left}
            active={variants[v] === 'focus' || variants[v] === 'error'}
          />
        ))}
        {VARIANTS.filter((v) => variants[v] === 'done').map((v) => (
          <IsoLink key={`gone-${v}`} from={{ ...CENTRE[v], z: 0 }} to={{ ...doneCentre(v), z: 0 }} color={shades.micro.left} dashed />
        ))}
      </AnimatePresence>

      <IsoBlock at={corner(S_CENTRE, PLATE)} {...PLATE} tone="neutral" label={step.plate} labelOn="top" />

      {VARIANTS.map((v) => {
        const state = variants[v]
        const done = state === 'done'
        return (
          <IsoBlock
            key={`variant-${v}`}
            at={done ? corner(doneCentre(v), DONE) : corner(CENTRE[v], BLOCK)}
            {...(done ? DONE : BLOCK)}
            tone={toneOf[state]}
            label={done ? `${v} ✓` : LABEL[v]}
            labelOn={done ? 'top' : 'front'}
            active={state === 'focus' || state === 'error'}
          />
        )
      })}
    </svg>
  )
}
