import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { FieldId, FieldKind, Step } from './steps'

/*
 * Floor plan (world units), 12 × 10. Boundary is the parent at the back; Form sits straight below it on screen,
 * one level further forward (same x − y). Form's three inputs are plates on a pad in front-left of it; window's
 * error listener is a pad at the back right, where errors that skip the boundary land.
 *
 *   Boundary           centre (3.2, 2.0)
 *   Form / fallback    centre (5.6, 4.4)
 *   inputs pad         x 2.4..6.2, y 6.2..9.2: name, note, tag plates
 *   window pad         x 8.0..11.8, y 1.0..3.6: one plate per escaped error
 */
const COLS = 12
const ROWS = 10
const BLOCK = { w: 3.2, d: 1.3, h: 0.8 }
const PLATE = { w: 3.4, d: 0.8, h: 0.25 }
const BOUNDARY = { x: 3.2, y: 2.0 }
const FORM = { x: 5.6, y: 4.4 }
const FIELD_AT: Record<FieldId, { x: number; y: number; z: number }> = {
  name: { x: 2.6, y: 6.4, z: 0 },
  note: { x: 2.6, y: 7.3, z: 0 },
  tag: { x: 2.6, y: 8.2, z: 0 },
}
const ESCAPED_AT = [
  { x: 8.2, y: 1.3, z: 0 },
  { x: 8.2, y: 2.4, z: 0 },
]

const fieldTone: Record<FieldKind, ShadeName> = { state: 'macro', dom: 'neutral', locked: 'neutral' }
const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })

export function Scene({ step }: { step: Step }) {
  const { form, boundary, fields, escaped, warn } = step
  const formTone: ShadeName = form === 'render' ? 'stack' : form === 'threw' ? 'webapi' : 'macro'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Boundary ${boundary}. Form ${form}. Inputs: ${fields.map((f) => f.text).join(', ') || 'none'}. Errors at window: ${
        escaped.map((e) => e.text).join(', ') || 'none'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={8.0} y={1.0} w={3.8} d={2.6} tone="webapi" label="window error" active={escaped.some((e) => e.active)} />
      <IsoPad x={2.4} y={6.2} w={3.8} d={3.0} tone="neutral" label="inputs" active={fields.some((f) => f.active)} />

      {/* Links and alert rings before the blocks so the blocks cover them. */}
      <IsoLink
        from={{ ...BOUNDARY, z: 0 }}
        to={{ ...FORM, z: 0 }}
        color={form === 'render' ? shades.stack.top : shades.neutral.edge}
        active={form === 'render'}
      />
      {form === 'threw' && <IsoRing cx={FORM.x} cy={FORM.y} r={2.0} spinning tone="alert" />}

      <IsoBlock
        at={corner(BOUNDARY, BLOCK)}
        {...BLOCK}
        tone={boundary === 'caught' ? 'micro' : 'neutral'}
        label="Boundary"
        active={boundary === 'caught' && form === 'threw'}
      />

      <AnimatePresence>
        {escaped.map((e, i) => (
          <IsoBlock
            key={`esc-${e.id}`}
            at={ESCAPED_AT[i]}
            {...PLATE}
            tone="webapi"
            label={e.text}
            labelOn="top"
            active={e.active}
            enterFrom={{ x: -3, y: 3, z: 1.2 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {form === 'gone' ? (
          <IsoBlock
            key="fallback"
            at={corner(FORM, PLATE)}
            {...PLATE}
            tone="micro"
            label="Something broke"
            labelOn="top"
            enterFrom={{ x: -2.4, y: -2.4, z: 1 }}
          />
        ) : (
          <IsoBlock
            key="form"
            at={corner(FORM, BLOCK)}
            {...BLOCK}
            tone={formTone}
            label="Form"
            active={form === 'render' || form === 'threw'}
            exitTo={{ x: 0, y: 0, z: -1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {fields.map((f) => (
          <IsoBlock
            key={`field-${f.id}`}
            at={FIELD_AT[f.id]}
            {...PLATE}
            tone={f.active ? 'stack' : f.kind === 'locked' && warn ? 'webapi' : fieldTone[f.kind]}
            label={f.text}
            labelOn="top"
            active={f.active}
            exitTo={{ x: 0, y: 0, z: -1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
