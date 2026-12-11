import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor } from '../../iso'
import type { RuleId, Step, TargetId } from './steps'

/*
 * Floor plan (world units):
 *
 *   call site      x 0..6.6,   y 0..2.2     (one block: the call expression being resolved)
 *   rules          x 0..2.8,   y 3.2..9.8   (five plates: default, implicit, explicit, new, arrow)
 *   this →         x 3.8..6.6, y 3.2..9.8   (cat, dog, owl, fox, undefined)
 */
const COLS = 6.8
const ROWS = 10.6

const CALL = { x: 0, y: 0, w: 6.6, d: 2.2 }
const RULES = { x: 0, y: 3.2, w: 2.8, d: 6.6 }
const THIS = { x: 3.8, y: 3.2, w: 2.8, d: 6.6 }
const ROW = { w: 2.4, d: 1, top: 0.35, gap: 1.25 }

const rules: RuleId[] = ['default', 'implicit', 'explicit', 'new', 'arrow']
const targets: TargetId[] = ['cat', 'dog', 'owl', 'fox', 'none']
const targetLabel: Record<TargetId, string> = {
  cat: '{ cat }',
  dog: '{ dog }',
  owl: '{ owl }',
  fox: '{ fox }',
  none: 'undefined',
}

const rowY = (i: number) => ROW.top + i * ROW.gap

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const targetIndex = step.target ? targets.indexOf(step.target) : -1

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={
        step.call
          ? `Call site ${step.call}.${step.rule ? ` Rule: ${step.rule}.` : ''}${
              step.target ? ` this is ${step.target === 'none' ? 'undefined' : step.target}.` : ''
            }`
          : 'No call yet. Objects cat, dog and owl exist.'
      }
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...CALL} tone="stack" label="call site" active={!!step.call} />
      <IsoPad {...RULES} tone="neutral" label="rule" active={!!step.rule} />
      <IsoPad {...THIS} tone="macro" label="this →" active={!!step.target} />

      <AnimatePresence>
        {step.call && (
          <IsoBlock
            key={`call-${step.call}`}
            at={{ x: CALL.x + 0.3, y: CALL.y + 0.4, z: 0 }}
            w={6}
            d={1.4}
            h={0.6}
            tone="stack"
            label={step.call}
            active
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>

      {rules.map((r, i) => {
        const on = step.rule === r
        return (
          <IsoBlock
            key={`rule-${r}`}
            at={{ x: RULES.x + 0.2, y: RULES.y + rowY(i), z: on ? 0.25 : 0 }}
            w={ROW.w}
            d={ROW.d}
            h={0.3}
            tone={on ? 'stack' : 'neutral'}
            label={r}
            labelOn="top"
          />
        )
      })}

      <AnimatePresence>
        {targets
          .filter((t) => step.objects.includes(t))
          .map((t) => {
            const i = targets.indexOf(t)
            const on = step.target === t
            return (
              <IsoBlock
                key={`obj-${t}`}
                at={{ x: THIS.x + 0.2, y: THIS.y + rowY(i), z: 0 }}
                w={ROW.w}
                d={ROW.d}
                h={0.45}
                tone={t === 'none' ? 'webapi' : on ? 'stack' : 'macro'}
                label={targetLabel[t]}
                labelOn="top"
                active={on}
                enterFrom={{ x: 0, y: 0, z: 2.5 }}
              />
            )
          })}
      </AnimatePresence>

      <AnimatePresence>
        {step.target && step.rule && (
          <IsoArrow
            key={`this-${stepIndex}`}
            from={{ x: CALL.x + 3.3, y: CALL.y + 1.1, z: 0.6 }}
            to={{ x: THIS.x + 1.4, y: THIS.y + rowY(targetIndex) + 0.5, z: 0.45 }}
            color={step.target === 'none' ? shades.webapi.left : shades.stack.left}
            arc={1.6}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
