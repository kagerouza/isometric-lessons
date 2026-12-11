import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type Point3, type ShadeName } from '../../iso'
import type { ModId, Status, Step } from './steps'

/*
 * Floor plan (world units):
 *
 *   phase strip     y 0.2..1.1, three plates at x 0.2 / 4.3 / 8.4 (w 3.8)
 *   main.mjs        x 0..5.4,   y 1.8..5.2
 *   logger.mjs      x 7..12.4,  y 1.8..5.2
 *   counter.mjs     x 3.5..8.9, y 7..10.4
 *
 *   Inside each pad: a status plate along the back (y +0.25), then two binding
 *   slots side by side (x +0.2 and +2.8, y +1.5). Import edges run between pads on
 *   the floor; live-binding arrows run from each import slot to counter's export slot.
 */
const COLS = 12.4
const ROWS = 11.3

const PAD = { w: 5.4, d: 3.4 }
const pads: Record<ModId, { x: number; y: number }> = {
  main: { x: 0, y: 1.8 },
  logger: { x: 7, y: 1.8 },
  counter: { x: 3.5, y: 7 },
}
const SLOT = { w: 2.4, d: 1.3 }
const slotAt = (m: ModId, i: number): Point3 => ({ x: pads[m].x + 0.2 + i * 2.6, y: pads[m].y + 1.5, z: 0 })
const slotTop = (m: ModId, i: number, h: number): Point3 => ({
  x: pads[m].x + 0.2 + i * 2.6 + SLOT.w / 2,
  y: pads[m].y + 1.5 + SLOT.d / 2,
  z: h,
})

const phases = ['1 · parse', '2 · link', '3 · evaluate']
const statusTone: Record<Status, ShadeName> = {
  hidden: 'neutral',
  parsed: 'neutral',
  linked: 'neutral',
  evaluating: 'stack',
  evaluated: 'micro',
}
const order: ModId[] = ['main', 'logger', 'counter'] // back to front

/** Import edges of the graph: importer → imported, drawn between pad edges on the floor. */
const edges: { id: string; from: Point3; to: Point3; needs: ModId }[] = [
  { id: 'main-logger', from: { x: 5.4, y: 3.5 }, to: { x: 7, y: 3.5 }, needs: 'logger' },
  { id: 'main-counter', from: { x: 3, y: 5.2 }, to: { x: 4.4, y: 7 }, needs: 'counter' },
  { id: 'logger-counter', from: { x: 10.6, y: 5.2 }, to: { x: 8.4, y: 7 }, needs: 'counter' },
]

export function Scene({ step }: { step: Step }) {
  const isLinked = step.phase >= 1
  const countLabel = step.count === null ? '' : step.count === 'TDZ' ? 'count: TDZ' : `count: ${step.count}`

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`Phase: ${phases[step.phase]}. ${order
        .filter((m) => step.mods[m] !== 'hidden')
        .map((m) => `${m}.mjs ${step.mods[m]}`)
        .join(', ')}.${step.count !== null ? ` counter's ${countLabel}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Phase strip */}
      {phases.map((p, i) => (
        <IsoBlock
          key={`phase-${i}`}
          at={{ x: 0.2 + i * 4.1, y: 0.2, z: 0 }}
          w={3.8}
          d={0.9}
          h={0.3}
          tone={i < step.phase ? 'micro' : i === step.phase ? 'stack' : 'neutral'}
          label={p}
          labelOn="top"
          active={i === step.phase}
        />
      ))}

      {/* Module pads */}
      {order.map((m) => (
        <AnimatePresence key={`pad-${m}`}>
          {step.mods[m] !== 'hidden' && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <IsoPad
                {...pads[m]}
                {...PAD}
                tone={statusTone[step.mods[m]]}
                label={`${m}.mjs`}
                active={step.mods[m] === 'evaluating'}
              />
            </motion.g>
          )}
        </AnimatePresence>
      ))}

      {/* Import edges between pads */}
      <AnimatePresence>
        {edges.map((e) =>
          step.mods[e.needs] !== 'hidden' ? (
            <IsoArrow key={`edge-${e.id}`} from={e.from} to={e.to} color={shades.neutral.edge} arc={0.4} />
          ) : null,
        )}
      </AnimatePresence>

      {/* Status plates and binding slots, back to front */}
      {order.map((m) => (
        <AnimatePresence key={`content-${m}`}>
          {step.mods[m] !== 'hidden' && (
            <IsoBlock
              key={`${m}-status`}
              at={{ x: pads[m].x + 0.2, y: pads[m].y + 0.25, z: 0 }}
              w={5}
              d={0.8}
              h={0.25}
              tone={statusTone[step.mods[m]]}
              label={step.mods[m]}
              labelOn="top"
              active={step.mods[m] === 'evaluating'}
            />
          )}
          {isLinked && m !== 'counter' && (
            <IsoBlock
              key={`${m}-count`}
              at={slotAt(m, 0)}
              {...SLOT}
              h={0.3}
              tone={m === 'main' && step.blocked ? 'webapi' : step.read === m ? 'stack' : 'neutral'}
              label={m === 'main' && step.blocked ? 'read-only' : 'count'}
              active={step.read === m || (m === 'main' && step.blocked)}
            />
          )}
          {isLinked && m !== 'counter' && (
            <IsoBlock key={`${m}-inc`} at={slotAt(m, 1)} {...SLOT} h={0.3} tone="neutral" label="inc" />
          )}
          {isLinked && m === 'counter' && (
            <IsoBlock
              key="counter-count"
              at={slotAt(m, 0)}
              {...SLOT}
              h={0.5}
              tone={step.count === 'TDZ' ? 'webapi' : 'macro'}
              label={countLabel}
              active={step.wrote || !!step.read}
            />
          )}
          {isLinked && m === 'counter' && (
            <IsoBlock key="counter-inc" at={slotAt(m, 1)} {...SLOT} h={0.5} tone="macro" label="inc: fn" />
          )}
        </AnimatePresence>
      ))}

      {/* Live bindings: each import slot points at counter's export slot */}
      <AnimatePresence>
        {isLinked &&
          (['main', 'logger'] as const).flatMap((m) => [
            <IsoArrow
              key={`live-${m}-count`}
              from={slotTop(m, 0, 0.3)}
              to={slotTop('counter', 0, 0.5)}
              color={step.read === m ? shades.stack.top : shades.macro.left}
              arc={1.6}
            />,
            <IsoArrow
              key={`live-${m}-inc`}
              from={slotTop(m, 1, 0.3)}
              to={slotTop('counter', 1, 0.5)}
              color={shades.neutral.edge}
              arc={1.6}
            />,
          ])}
      </AnimatePresence>
    </svg>
  )
}
