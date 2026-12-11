import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type Point3 } from '../../iso'
import type { BindState, Binding, Step } from './steps'

/*
 * Floor plan (world units):
 *
 *   call stack        x 0..3,   y 0..3      (global frame, then greet's frame on top)
 *   phase             x 0..3,   y 4.4..6.6  (creation / execution of the top context)
 *   global record     x 4..9.6, y 0..4      (rows: count, greet, limit)
 *   greet's record    x 4..9.6, y 5..7.6    (rows: name, tag; only while greet runs)
 */
const COLS = 9.8
const ROWS = 8.6

const STACK = { x: 0, y: 0, w: 3, d: 3 }
const PHASE = { x: 0, y: 4.4, w: 3, d: 2.2 }
const GLOBAL = { x: 4, y: 0, w: 5.6, d: 4 }
const LOCAL = { x: 4, y: 5, w: 5.6, d: 2.6 }
const FRAME_H = 0.6
const FRAME_GAP = 0.1
const ROW = { x: 0.3, w: 5, d: 1, h: 0.35, gap: 1.2, top: 0.4 }

const globalRow: Record<string, number> = { count: 0, greet: 1, limit: 2 }
const localRow: Record<string, number> = { name: 0, tag: 1 }

/** Binding state → tone. Kept consistent with the legend in index.tsx. */
const stateTone: Record<BindState, 'webapi' | 'macro' | 'micro'> = {
  uninit: 'webapi',
  undef: 'macro',
  value: 'micro',
}

const stateWord: Record<BindState, string> = { uninit: 'uninitialized', undef: 'undefined', value: 'set' }

function describe(b: Binding) {
  return b.state === 'value' ? b.text : `${b.id} ${stateWord[b.state]}`
}

export function Scene({ step }: { step: Step }) {
  const top = step.stack.length - 1
  const inGreet = step.stack[top].id === 'greet'
  const frameTop: Point3 = { x: 1.5, y: 1.5, z: step.stack.length * (FRAME_H + FRAME_GAP) - FRAME_GAP }
  const recordAnchor: Point3 = inGreet ? { x: LOCAL.x + 1, y: LOCAL.y + 1.3, z: ROW.h } : { x: GLOBAL.x + 1, y: GLOBAL.y + 2, z: ROW.h }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Execution context scene. ${step.phase} phase of ${step.stack[top].label}. Global record: ${
        step.globals.length ? step.globals.map(describe).join(', ') : 'empty'
      }.${step.locals ? ` greet record: ${step.locals.map(describe).join(', ')}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...STACK} tone="stack" label="call stack" active />
      <IsoPad {...PHASE} tone="neutral" label="phase" active />
      <IsoPad {...GLOBAL} tone="neutral" label="global record" active={!inGreet} />
      <AnimatePresence>
        {step.locals && (
          <motion.g key="pad-local" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoPad {...LOCAL} tone="stack" label="greet's record" active />
          </motion.g>
        )}
      </AnimatePresence>

      {/* Execution contexts */}
      <AnimatePresence>
        {step.stack.map((f, i) => (
          <IsoBlock
            key={`stack-${f.id}`}
            at={{ x: STACK.x, y: STACK.y, z: i * (FRAME_H + FRAME_GAP) }}
            w={STACK.w}
            d={STACK.d}
            h={FRAME_H}
            tone={i === top ? 'stack' : 'neutral'}
            label={f.label}
            active={i === top && i > 0}
          />
        ))}
      </AnimatePresence>

      {/* Phase of the top context */}
      <IsoBlock
        key="phase"
        at={{ x: PHASE.x + 0.2, y: PHASE.y + 0.4, z: 0 }}
        w={2.6}
        d={1.4}
        h={0.5}
        tone={step.phase === 'creation' ? 'stack' : 'neutral'}
        label={step.phase}
      />

      {/* Global bindings */}
      <AnimatePresence>
        {step.globals.map((b) => (
          <IsoBlock
            key={`g-${b.id}`}
            at={{ x: GLOBAL.x + ROW.x, y: GLOBAL.y + ROW.top + globalRow[b.id] * ROW.gap, z: 0 }}
            w={ROW.w}
            d={ROW.d}
            h={ROW.h}
            tone={stateTone[b.state]}
            label={b.text}
            labelOn="top"
            active={step.changed === b.id && !inGreet}
            enterFrom={{ x: 0, y: 0, z: 2 }}
          />
        ))}
      </AnimatePresence>

      {/* greet's bindings */}
      <AnimatePresence>
        {step.locals?.map((b) => (
          <IsoBlock
            key={`l-${b.id}`}
            at={{ x: LOCAL.x + ROW.x, y: LOCAL.y + ROW.top + localRow[b.id] * ROW.gap, z: 0 }}
            w={ROW.w}
            d={ROW.d}
            h={ROW.h}
            tone={stateTone[b.state]}
            label={b.text}
            labelOn="top"
            active={step.changed === b.id}
            enterFrom={{ x: 0, y: 0, z: 2 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        <IsoArrow key={`ctx-${step.stack[top].id}`} from={frameTop} to={recordAnchor} color={shades.stack.left} arc={1.4} />
        {step.locals && (
          <IsoArrow
            key="outer"
            from={{ x: LOCAL.x + 5.2, y: LOCAL.y + 0.6, z: ROW.h }}
            to={{ x: GLOBAL.x + 5.2, y: GLOBAL.y + 3.6, z: ROW.h }}
            color={shades.neutral.edge}
            arc={1}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
