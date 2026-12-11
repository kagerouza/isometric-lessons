import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type Point3 } from '../../iso'
import type { EnvId, RefId, Step } from './steps'

/*
 * Floor plan (world units):
 *
 *   call stack     x 0..3,  y 0..3
 *   global env     x 4..11, y 0..2.4   (three bindings: make, a, b)
 *   env #1         x 0..3,  y 4.5..7   function object #1 below it at y 9
 *   env #2         x 5..8,  y 4.5..7   function object #2 below it at y 9
 */
const COLS = 11
const ROWS = 11.2

const STACK = { x: 0, y: 0, w: 3, d: 3 }
const GLOBAL = { x: 4, y: 0, w: 7, d: 2.4 }
const ENV: Record<EnvId, { x: number; y: number; w: number; d: number }> = {
  e1: { x: 0, y: 4.5, w: 3, d: 2.5 },
  e2: { x: 5, y: 4.5, w: 3, d: 2.5 },
}
const FN_Y = 9
const FRAME_H = 0.6
const FRAME_GAP = 0.1
const BIND = { w: 2.2, d: 1.4, h: 0.5 }
const bindX = { make: 4.25, a: 6.5, b: 8.75 }

const envTone = { e1: 'micro', e2: 'macro' } as const

/** Anchor points for reference arrows, roughly on the top face of each thing. */
const anchors = {
  a: { x: bindX.a + 1.1, y: 1.2, z: BIND.h },
  b: { x: bindX.b + 1.1, y: 1.2, z: BIND.h },
  f1: { x: ENV.e1.x + 1.5, y: FN_Y + 0.7, z: 0.5 },
  f2: { x: ENV.e2.x + 1.5, y: FN_Y + 0.7, z: 0.5 },
  e1: { x: ENV.e1.x + 1.5, y: ENV.e1.y + 1.25, z: 0.5 },
  e2: { x: ENV.e2.x + 1.5, y: ENV.e2.y + 1.25, z: 0.5 },
} satisfies Record<string, Point3>

function refEnds(id: RefId, stackTop: Point3): [Point3, Point3, string] {
  switch (id) {
    case 'a-f1':
      return [anchors.a, anchors.f1, shades.neutral.edge]
    case 'b-f2':
      return [anchors.b, anchors.f2, shades.neutral.edge]
    case 'f1-e1':
      return [anchors.f1, anchors.e1, shades.micro.left]
    case 'f2-e2':
      return [anchors.f2, anchors.e2, shades.macro.left]
    case 'mk-e1':
    case 'run-e1':
      return [stackTop, anchors.e1, shades.stack.left]
    case 'mk-e2':
    case 'run-e2':
      return [stackTop, anchors.e2, shades.stack.left]
  }
}

export function Scene({ step }: { step: Step }) {
  const stackTop: Point3 = { x: 1.5, y: 1.5, z: step.stack.length * (FRAME_H + FRAME_GAP) }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Closures scene. Stack: ${step.stack.map((f) => f.label).join(', ')}. ${step.envs
        .map((e) => `${e.id === 'e1' ? 'env #1' : 'env #2'} has ${e.count}`)
        .join('. ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...STACK} tone="stack" label="call stack" active={step.stack.length > 1} />
      <IsoPad {...GLOBAL} tone="neutral" label="global environment" active />

      <AnimatePresence>
        {step.envs.map((e) => (
          <motion.g key={`pad-${e.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoPad {...ENV[e.id]} tone={envTone[e.id]} label={e.id === 'e1' ? 'env #1' : 'env #2'} active />
          </motion.g>
        ))}
      </AnimatePresence>

      {/* Stack frames */}
      <AnimatePresence>
        {step.stack.map((f, i) => (
          <IsoBlock
            key={`stack-${f.id}`}
            at={{ x: STACK.x, y: STACK.y, z: i * (FRAME_H + FRAME_GAP) }}
            w={STACK.w}
            d={STACK.d}
            h={FRAME_H}
            tone={f.id === 'global' ? 'neutral' : 'stack'}
            label={f.label}
            active={i === step.stack.length - 1 && i > 0}
          />
        ))}
      </AnimatePresence>

      {/* Global bindings */}
      {(['make', 'a', 'b'] as const).map((k) => (
        <IsoBlock
          key={`bind-${k}`}
          at={{ x: bindX[k], y: 0.5, z: 0 }}
          {...BIND}
          tone="neutral"
          label={step.globals[k]}
          active={step.changed === k}
        />
      ))}

      {/* Environment records: one binding each */}
      <AnimatePresence>
        {step.envs.map((e) => (
          <IsoBlock
            key={`count-${e.id}`}
            at={{ x: ENV[e.id].x + 0.4, y: ENV[e.id].y + 0.55, z: 0 }}
            {...BIND}
            tone={envTone[e.id]}
            label={e.count}
            active={step.changed === e.id}
          />
        ))}
      </AnimatePresence>

      {/* Function objects */}
      <AnimatePresence>
        {step.fns.map((f) => (
          <IsoBlock
            key={`fn-${f}`}
            at={{ x: (f === 'f1' ? ENV.e1.x : ENV.e2.x) + 0.4, y: FN_Y, z: 0 }}
            {...BIND}
            tone="neutral"
            label={f === 'f1' ? 'ƒ incr #1' : 'ƒ incr #2'}
            enterFrom={{ x: 0, y: -2, z: 2 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {step.refs.map((r) => {
          const [from, to, color] = refEnds(r, stackTop)
          return <IsoArrow key={`ref-${r}`} from={from} to={to} color={color} arc={1.5} />
        })}
      </AnimatePresence>
    </svg>
  )
}
