import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { PropState, SlotState, Step } from './steps'

/*
 * Floor plan (world units). Two anti-diagonal rows, each level on screen. The back row is what
 * the target type asks for (thin slots); the front row is what the source has (blocks). Column k
 * of the source sits straight in front of slot k, so a match reads top to bottom.
 *
 *   header plate   centre (2.6, 2.4), w 5        what is compared, e.g. "p3 → Point"
 *   slots          (2.2, 6.8) · (5.2, 3.8) · (8.2, 0.8)      w 3, d 1.2
 *   props          each slot + (1.8, 1.8): (4.0, 8.6) · (7.0, 5.6) · (10.0, 2.6)
 */
const COLS = 11.8
const ROWS = 9.6
const SLOT = { w: 3, d: 1.2, h: 0.3 }
const PROP = { w: 3, d: 1.2, h: 0.7 }
const PLATE = { w: 5, d: 1.0, h: 0.25 }
const PLATE_CENTRE = { x: 2.6, y: 2.4 }
const SLOT_CENTRE = [
  { x: 2.2, y: 6.8 },
  { x: 5.2, y: 3.8 },
  { x: 8.2, y: 0.8 },
]
const SHIFT = 1.8
const propCentre = (k: number) => ({ x: SLOT_CENTRE[k].x + SHIFT, y: SLOT_CENTRE[k].y + SHIFT })

const slotTone: Record<SlotState, ShadeName> = { in: 'macro', ok: 'micro', skip: 'neutral', error: 'webapi' }
const propTone: Record<PropState, ShadeName> = { focus: 'stack', ok: 'micro', extra: 'neutral', error: 'webapi' }
const linkColor: Record<PropState, string> = {
  focus: shades.stack.top,
  ok: shades.micro.left,
  extra: shades.neutral.edge,
  error: shades.webapi.left,
}

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })

export function Scene({ step }: { step: Step }) {
  const { slots, props } = step
  const describe = (list: ({ label: string; state: string } | null)[]) =>
    list.flatMap((it) => (it ? [`${it.label} ${it.state}`] : [])).join(', ') || 'none'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${step.header}. Target needs: ${describe(slots)}. Source has: ${describe(props)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoBlock at={corner(PLATE_CENTRE, PLATE)} {...PLATE} tone="stack" label={step.header} labelOn="top" />

      {/* Links from each requirement to the source property that meets (or fails) it. */}
      <AnimatePresence>
        {props.map((pr, k) =>
          pr && slots[k] ? (
            <IsoLink
              key={`link-${k}-${pr.label}`}
              from={{ ...SLOT_CENTRE[k], z: 0 }}
              to={{ ...propCentre(k), z: 0 }}
              color={linkColor[pr.state]}
              dashed={pr.state === 'extra'}
              active={pr.state === 'error'}
            />
          ) : null,
        )}
      </AnimatePresence>

      <AnimatePresence>
        {slots.map((sl, k) =>
          sl ? (
            <IsoBlock
              key={`slot-${k}-${sl.label}`}
              at={corner(SLOT_CENTRE[k], SLOT)}
              {...SLOT}
              tone={slotTone[sl.state]}
              label={sl.label}
              labelOn="top"
              enterFrom={{ x: -1, y: -1, z: 0 }}
              exitTo={{ x: -1, y: -1, z: 0 }}
            />
          ) : null,
        )}
      </AnimatePresence>

      <AnimatePresence>
        {props.map((pr, k) =>
          pr ? (
            <IsoBlock
              key={`prop-${k}-${pr.label}`}
              at={corner(propCentre(k), PROP)}
              {...PROP}
              tone={propTone[pr.state]}
              label={pr.label}
              active={pr.state === 'focus' || pr.state === 'error'}
              enterFrom={{ x: 1.5, y: 1.5, z: 0 }}
              exitTo={{ x: 1.5, y: 1.5, z: 0 }}
            />
          ) : null,
        )}
      </AnimatePresence>
    </svg>
  )
}
