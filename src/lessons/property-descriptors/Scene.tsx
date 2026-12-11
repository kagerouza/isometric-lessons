import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type Point3, type ShadeName } from '../../iso'
import type { Flag, PropRow, Step } from './steps'

/*
 * Floor plan (world units):
 *
 *   operation  x 0..3.4    y 0.5..4.7   (the call being tried, one block)
 *   user       x 4.2..11.2 y 0.5..4.7   one row per property, back to front:
 *              row 0 = [[Extensible]], then name, id, upper
 *              each row: key plate x 4.4..7.8, flag cubes W E C at x 7.95 / 9.0 / 10.05
 */
const COLS = 11.2
const ROWS = 5.9
const PAD_Y = 0.5
const PAD_D = 4.2
const OP = { x: 0, w: 3.4 }
const OBJ = { x: 4.2, w: 7 }
const KEY_X = OBJ.x + 0.2
const KEY_W = 3.4
const CUBE_W = 0.95
const cubeX: Record<Flag, number> = { w: 7.95, e: 9.0, c: 10.05 }
const flags: Flag[] = ['w', 'e', 'c']
const ROW = { d: 0.75, h: 0.4 }

const rowY = (row: number) => PAD_Y + 0.3 + row * 0.95

function cube(p: PropRow, f: Flag): { label: string; tone: ShadeName } {
  if (f === 'w' && p.kind === 'accessor') return { label: 'get', tone: 'macro' }
  const on = p[f]
  return { label: `${f.toUpperCase()}${on ? '✓' : '✗'}`, tone: on ? 'micro' : 'neutral' }
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const focusRow = step.focus ? step.props.findIndex((p) => p.id === step.focus) + 1 : -1
  const opAt: Point3 = { x: OP.x + 0.2, y: PAD_Y + 1.5, z: 0 }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`user is ${step.extensible ? 'extensible' : 'not extensible'}. ${step.props
        .map((p) =>
          p.kind === 'data'
            ? `${p.label}: writable ${p.w}, enumerable ${p.e}, configurable ${p.c}`
            : `${p.label}: getter, enumerable ${p.e}, configurable ${p.c}`,
        )
        .join('. ')}.${step.op ? ` Operation: ${step.op.label}${step.op.refused ? ', refused' : ''}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={OP.x} y={PAD_Y} w={OP.w} d={PAD_D} tone="stack" label="operation" active={!!step.op} />
      <IsoPad x={OBJ.x} y={PAD_Y} w={OBJ.w} d={PAD_D} tone="neutral" label="user · own properties" active />

      {/* The operation being tried */}
      <AnimatePresence>
        {step.op && (
          <IsoBlock
            key={`op-${step.op.id}`}
            at={opAt}
            w={3}
            d={1.2}
            h={0.6}
            tone={step.op.refused ? 'webapi' : 'stack'}
            label={step.op.label}
            active
            enterFrom={{ x: 0, y: 0, z: 2 }}
            exitTo={{ x: 0, y: 0, z: 2 }}
          />
        )}
      </AnimatePresence>

      {/* Row 0: can new keys be added? */}
      <IsoBlock
        key="row-ext-key"
        at={{ x: KEY_X, y: rowY(0), z: 0 }}
        w={KEY_W}
        d={ROW.d}
        h={ROW.h}
        tone="neutral"
        label="[[Extensible]]"
        labelOn="top"
      />
      <IsoBlock
        key="row-ext-flag"
        at={{ x: cubeX.w, y: rowY(0), z: 0 }}
        w={cubeX.c + CUBE_W - cubeX.w}
        d={ROW.d}
        h={ROW.h}
        tone={step.extensible ? 'micro' : 'neutral'}
        label={step.extensible ? 'add keys ✓' : 'add keys ✗'}
        labelOn="top"
        active={step.flag === 'x'}
      />

      {/* One row per own property: key plate + flag cubes */}
      <AnimatePresence>
        {step.props.flatMap((p, i) => {
          const y = rowY(i + 1)
          return [
            <IsoBlock
              key={`row-${p.id}-key`}
              at={{ x: KEY_X, y, z: 0 }}
              w={KEY_W}
              d={ROW.d}
              h={ROW.h}
              tone={step.focus === p.id ? 'stack' : 'macro'}
              label={p.kind === 'accessor' ? `${p.label} (get)` : p.label}
              labelOn="top"
              active={step.focus === p.id}
              enterFrom={{ x: -3, y: 0, z: 1.5 }}
            />,
            ...flags.map((f) => {
              const c = cube(p, f)
              const hot = step.flag === f || (step.flag === 'x' && (f === 'c' || (f === 'w' && p.kind === 'data')))
              return (
                <IsoBlock
                  key={`row-${p.id}-${f}`}
                  at={{ x: cubeX[f], y, z: 0 }}
                  w={CUBE_W}
                  d={ROW.d}
                  h={ROW.h}
                  tone={c.tone}
                  label={c.label}
                  labelOn="top"
                  active={hot && (step.flag !== 'w' || step.focus === p.id)}
                  enterFrom={{ x: -3, y: 0, z: 1.5 }}
                />
              )
            }),
          ]
        })}
      </AnimatePresence>

      <AnimatePresence>
        {step.op && focusRow > 0 && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={{ x: OP.x + 3.2, y: opAt.y + 0.6, z: 0.6 }}
            to={{ x: KEY_X + 0.4, y: rowY(focusRow) + 0.4, z: ROW.h }}
            color={step.op.refused ? shades.webapi.left : shades.stack.edge}
            arc={1}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
