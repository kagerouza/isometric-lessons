import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import { PHASES, type Cart, type CartId, type Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Everything is a thin plate labelled on top, so nothing hides a label.
 *
 *   back row     DEFAULTS            x 0.3 .. 3.5   y 0.3 .. 1.2
 *                DEFAULTS.items      x 0.3 .. 3.5   y 1.7 .. 2.6
 *   middle row   carts ana · ben · cy, at x 4.2 / 6.6 / 9.0, w 2.0   y 3.4 .. 4.3
 *                a cart's own items plate in front of it               y 4.9 .. 5.7
 *   front row    the five phases, left to right in time (+x)           y 7.4 .. 8.2
 *
 * A cart whose items is the shared array is linked across the floor to DEFAULTS.items. ana2 and ben2 (the fixed
 * carts) reuse ana's and ben's spots, with new ids so they arrive as new objects.
 */
const COLS = 12
const ROWS = 9
const CART_X: Record<CartId, number> = { ana: 4.2, ana2: 4.2, ben: 6.6, ben2: 6.6, cy: 9.0 }
const CART = { y: 3.4, w: 2.0, d: 0.9 }
const OWN = { y: 4.9, d: 0.8 }
const SHARED = { x: 0.3, y: 1.7, w: 3.2, d: 0.9 }
const PLATE_H = 0.25

const CART_TONE: Record<Cart['state'], ShadeName> = { focus: 'stack', ok: 'macro', bad: 'webapi', fixed: 'micro' }
const SHARED_TONE: Record<Step['shared']['state'], ShadeName> = {
  ok: 'macro',
  focus: 'stack',
  bad: 'webapi',
  frozen: 'neutral',
}

export function Scene({ step }: { step: Step }) {
  const { shared, carts, phase, threw } = step

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Phase: ${phase === undefined ? 'none' : (PHASES[phase] ?? 'done')}. DEFAULTS.items: ${shared.label}. Carts: ${
        carts.length ? carts.map((ct) => `${ct.label}${ct.shared ? ' (shared items)' : ` (own ${ct.own})`}`).join(', ') : 'none'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.1} y={0.1} w={3.6} d={2.7} tone="neutral" label="shared" />
      <IsoPad x={3.9} y={3.2} w={7.5} d={2.7} tone="macro" label="carts" active={carts.length > 0} />

      {threw && (
        <IsoRing cx={SHARED.x + SHARED.w / 2} cy={SHARED.y + SHARED.d / 2} r={1.2} spinning={false} tone="alert" />
      )}

      <AnimatePresence>
        {carts.map((ct) => {
          const x = CART_X[ct.id] + CART.w / 2
          return ct.shared ? (
            <IsoLink
              key={`link-${ct.id}`}
              from={{ x, y: CART.y, z: 0 }}
              to={{ x: SHARED.x + SHARED.w * 0.75, y: SHARED.y + SHARED.d, z: 0 }}
              color={ct.path ? shades.webapi.left : shades.macro.left}
              active={ct.path}
            />
          ) : (
            <IsoLink
              key={`link-${ct.id}`}
              from={{ x, y: CART.y + CART.d, z: 0 }}
              to={{ x, y: OWN.y, z: 0 }}
              color={shades.micro.left}
            />
          )
        })}
      </AnimatePresence>

      <IsoBlock at={{ x: 0.3, y: 0.3, z: 0 }} w={3.2} d={0.9} h={PLATE_H} tone="neutral" label="DEFAULTS" labelOn="top" />
      <IsoBlock
        at={{ x: SHARED.x, y: SHARED.y, z: 0 }}
        w={SHARED.w}
        d={SHARED.d}
        h={PLATE_H}
        tone={SHARED_TONE[shared.state]}
        label={shared.label}
        labelOn="top"
        active={shared.state === 'focus' || shared.state === 'bad'}
      />

      <AnimatePresence>
        {carts.map((ct) => (
          <IsoBlock
            key={`cart-${ct.id}`}
            at={{ x: CART_X[ct.id], y: CART.y, z: 0 }}
            w={CART.w}
            d={CART.d}
            h={PLATE_H}
            tone={CART_TONE[ct.state]}
            label={ct.label}
            labelOn="top"
            active={ct.state === 'focus'}
            enterFrom={{ x: 0, y: -0.8, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
        {carts
          .filter((ct) => ct.own)
          .map((ct) => (
            <IsoBlock
              key={`own-${ct.id}`}
              at={{ x: CART_X[ct.id], y: OWN.y, z: 0 }}
              w={CART.w}
              d={OWN.d}
              h={PLATE_H}
              tone="micro"
              label={ct.own}
              labelOn="top"
              enterFrom={{ x: 0, y: -0.8, z: 1 }}
              exitTo={{ x: 0, y: 0, z: 1 }}
            />
          ))}
      </AnimatePresence>

      {PHASES.map((name, i) => {
        const done = phase !== undefined && i < phase
        const now = phase === i
        return (
          <IsoBlock
            key={`phase-${name}`}
            at={{ x: 0.3 + i * 2.3, y: 7.4, z: 0 }}
            w={2.1}
            d={0.8}
            h={PLATE_H}
            tone={now ? 'stack' : done ? 'micro' : 'neutral'}
            label={name}
            labelOn="top"
            active={now}
          />
        )
      })}
    </svg>
  )
}
