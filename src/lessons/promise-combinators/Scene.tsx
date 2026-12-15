import { AnimatePresence, motion } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../iso'
import type { InState, Step } from './steps'

/*
 * Floor plan (world units):
 *
 *   inputs pad      x 0..10.2, y 0..1.8      pending input promises, one per index, above their slot
 *   slot pads       x i * 3.4, w 3, y 2.8..4.8   out[0] · out[1] · out[2]; a settled input drops into its slot
 *   combinator pad  x 0..10.2, y 5.8..7.6    the returned promise (result plate) and a "left · t" counter plate
 */
const COLS = 10.2
const ROWS = 8.4
const SLOT_STEP = 3.4
const INPUTS = { x: 0, y: 0, w: COLS, d: 1.8 }
const SLOT = { y: 2.8, w: 3, d: 2 }
const FRONT = { x: 0, y: 5.8, w: COLS, d: 1.8 }
const BLOCK = { w: 2.8, d: 1.2, h: 0.5 }

const tone: Record<InState, ShadeName> = {
  pending: 'macro',
  settling: 'stack',
  ok: 'micro',
  err: 'webapi',
  ignored: 'neutral',
}

export function Scene({ step }: { step: Step }) {
  // Back to front: inputs still waiting first, then the ones placed in slots.
  const inputs = [...step.inputs].sort((a, b) => Number(a.placed) - Number(b.placed) || a.slot - b.slot)
  const filled = new Set(step.inputs.filter((i) => i.placed).map((i) => i.slot))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${step.mode} scene. ${step.inputs
        .map((i) => `input ${i.slot}: ${i.label}, ${i.state}${i.placed ? ' in its slot' : ''}`)
        .join('. ')}. Result: ${step.result.label}. ${step.counter}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...INPUTS} tone="macro" label="inputs" active={step.inputs.some((i) => !i.placed)} />
      {[0, 1, 2].map((i) => (
        <IsoPad key={i} x={i * SLOT_STEP} {...SLOT} tone="neutral" label={`out[${i}]`} active={filled.has(i)} />
      ))}
      <IsoPad {...FRONT} tone="stack" label={step.mode} active />

      {/* Drawn before the blocks so it never covers a label: marks the rejection that decided the result. */}
      <AnimatePresence>
        {step.alert !== undefined && (
          <motion.g key="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoRing cx={step.alert * SLOT_STEP + 1.5} cy={SLOT.y + 1} r={1.5} spinning tone="alert" />
          </motion.g>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {inputs.map((i) => (
          <IsoBlock
            key={`in-${i.id}`}
            at={{ x: i.slot * SLOT_STEP + 0.1, y: i.placed ? SLOT.y + 0.4 : 0.3, z: 0 }}
            {...BLOCK}
            tone={tone[i.state]}
            label={i.label}
            active={i.state === 'settling'}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        <IsoBlock
          key={`result-${step.mode}-${step.result.label}`}
          at={{ x: 0.2, y: 6.1, z: 0 }}
          w={6.2}
          d={1.2}
          h={0.4}
          tone={step.result.tone}
          label={step.result.label}
          enterFrom={{ x: 0, y: -1.5, z: 1 }}
        />
      </AnimatePresence>
      <IsoBlock at={{ x: 6.8, y: 6.1, z: 0 }} w={3.2} d={1.2} h={0.25} tone="neutral" label={step.counter} labelOn="top" />
    </svg>
  )
}
