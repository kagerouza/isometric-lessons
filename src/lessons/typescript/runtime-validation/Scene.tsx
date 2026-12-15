import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Field, Step, ValueState } from './steps'

/*
 * Floor plan (world units). The JSON arrives on the left, passes the gate in the middle (a cast or a
 * check), and lands in User's fields on the right, stepping (+3.8, −2.6) so the three read level.
 * The plate at the back shows the type tsc gives the variable at this line.
 *
 *   type plate   centre (3.0, 1.5), w 5           (back, clear of the gate)
 *   input        centre (2.2, 7.4), w 2.8         (left)
 *   gate         centre (6.0, 4.8), w 2.8         (middle)
 *   fields       name (9.4, 3.8) · age (11.6, 1.6), w 3.2  (right, on the anti-diagonal)
 *   value token  on top of its field (z 0.8), or on the gate when the check refused it
 */
const COLS = 13.4
const ROWS = 8.6
const BLOCK = { d: 1.4, h: 0.8 }
const TOKEN = { w: 2.4, d: 1.0, h: 0.4 }
const PLATE = { w: 5, d: 1.2, h: 0.25 }

const PLATE_C = { x: 3.0, y: 1.5 }
const INPUT_C = { x: 2.2, y: 7.4 }
const GATE_C = { x: 6.0, y: 4.8 }
const FIELD_C: Record<Field, { x: number; y: number }> = {
  name: { x: 9.4, y: 3.8 },
  age: { x: 11.6, y: 1.6 },
}
const FIELD_LABEL: Record<Field, string> = { name: 'name: string', age: 'age: number' }
// Both fields sit on one anti-diagonal: draw the right one (age) first.
const FIELDS: Field[] = ['age', 'name']

const valueTone: Record<ValueState, ShadeName> = { in: 'stack', ok: 'micro', bad: 'webapi' }

const corner = (c: { x: number; y: number }, s: { w: number; d: number }, z = 0) => ({
  x: c.x - s.w / 2,
  y: c.y - s.d / 2,
  z,
})

export function Scene({ step }: { step: Step }) {
  const { gate, values, stopped, ring, input } = step
  const check = gate?.kind === 'check'
  const linkColor = check ? shades.macro.left : shades.neutral.edge

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`tsc type: ${step.plate}.${input ? ` JSON in: ${input}.` : ''}${
        gate ? ` Gate: ${gate.label} (${check ? 'runtime check' : 'no runtime code'}).` : ''
      } ${FIELDS.map((f) => `${f}: ${values[f]?.label ?? 'empty'}`).join(', ')}.${
        stopped ? ` Refused: ${stopped.label}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {ring && <IsoRing cx={FIELD_C[ring].x} cy={FIELD_C[ring].y} r={1.6} spinning tone="alert" />}

      {/* The path a value takes: JSON → gate → fields. Dashed when nothing checks it. */}
      {gate && (
        <>
          <IsoLink from={{ ...INPUT_C, z: 0 }} to={{ ...GATE_C, z: 0 }} color={linkColor} dashed={!check} />
          {FIELDS.map((f) => (
            <IsoLink
              key={`link-${f}`}
              from={{ ...GATE_C, z: 0 }}
              to={{ ...FIELD_C[f], z: 0 }}
              color={linkColor}
              dashed={!check}
              active={!!values[f]}
            />
          ))}
        </>
      )}

      <IsoPad {...corner(INPUT_C, { w: 3.4, d: 2 })} w={3.4} d={2} tone="neutral" label="JSON in" />

      <IsoBlock at={corner(PLATE_C, PLATE)} {...PLATE} tone="neutral" label={step.plate} labelOn="top" />

      {FIELDS.map((f) => {
        const v = values[f]
        return (
          <g key={`field-${f}`}>
            <IsoBlock at={corner(FIELD_C[f], { w: 3.2, d: BLOCK.d })} w={3.2} {...BLOCK} tone="macro" label={FIELD_LABEL[f]} />
            <AnimatePresence>
              {v && (
                <IsoBlock
                  key={`value-${f}-${v.label}`}
                  at={corner(FIELD_C[f], TOKEN, BLOCK.h)}
                  {...TOKEN}
                  tone={valueTone[v.state]}
                  label={v.label}
                  enterFrom={{ x: -5, y: 3, z: 0.5 }}
                  exitTo={{ x: 0, y: 0, z: 1 }}
                />
              )}
            </AnimatePresence>
          </g>
        )
      })}

      <AnimatePresence>
        {gate && (
          <IsoBlock
            key={`gate-${gate.kind}`}
            at={corner(GATE_C, { w: 2.8, d: BLOCK.d })}
            w={2.8}
            {...BLOCK}
            tone={check ? 'macro' : 'neutral'}
            label={gate.label}
            active={gate.active}
            enterFrom={{ x: 0, y: 0, z: 2 }}
            exitTo={{ x: 0, y: 0, z: 2 }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {stopped && (
          <IsoBlock
            key={`stopped-${stopped.label}`}
            at={corner(GATE_C, TOKEN, BLOCK.h)}
            {...TOKEN}
            tone={valueTone[stopped.state]}
            label={stopped.label}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.5 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {input && (
          <IsoBlock
            key={`input-${input}`}
            at={corner(INPUT_C, { w: 2.8, d: BLOCK.d })}
            w={2.8}
            {...BLOCK}
            tone="stack"
            label={input}
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
