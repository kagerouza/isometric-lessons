import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Phase, Step, Unit, UnitState } from './steps'

/*
 * Floor plan (world units). The five phases are pads in a row along +x (a timeline that runs
 * down-right on screen); whatever lives in each phase sits in front of its pad (larger y).
 *
 *   phase pads   y 0..2,  x = 0.2 + 2.5·i, w 2.2   (render, commit, layout, paint, effects)
 *   lane row 1   y 3.1..4.5   App · <button> · layout effect · screen · effect [n]
 *   lane row 2   y 5.6..7.0   effect [] (under the effects pad only; gap keeps row 1 labels visible)
 */
const COLS = 12.6
const ROWS = 7.4
const PAD = { w: 2.2, d: 2 }
const BLOCK = { w: 2.2, d: 1.4, h: 0.6 }
const PLATE = { w: 2.2, d: 1.4, h: 0.25 }

const PHASES: Phase[] = ['render', 'commit', 'layout', 'paint', 'effects']
const padX = (p: Phase) => 0.2 + 2.5 * PHASES.indexOf(p)

const LANE: Record<Unit, { phase: Phase; y: number; plate?: boolean }> = {
  app: { phase: 'render', y: 3.1 },
  dom: { phase: 'commit', y: 3.1, plate: true },
  layout: { phase: 'layout', y: 3.1 },
  screen: { phase: 'paint', y: 3.1, plate: true },
  effN: { phase: 'effects', y: 3.1 },
  effOnce: { phase: 'effects', y: 5.6 },
}
const ORDER: Unit[] = ['app', 'dom', 'layout', 'screen', 'effN', 'effOnce']

const toneOf: Record<UnitState, ShadeName> = {
  idle: 'neutral',
  run: 'stack',
  done: 'macro',
  skip: 'micro',
  dirty: 'webapi',
}

export function Scene({ step }: { step: Step }) {
  const present = ORDER.filter((id) => step.units[id])
  const at = (id: Unit) => ({ x: padX(LANE[id].phase), y: LANE[id].y, z: 0 })

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Update pipeline. Current phase: ${step.phase ?? 'none'}. ${
        present.map((id) => `${step.units[id]!.label}: ${step.units[id]!.state}`).join(', ') || 'Nothing mounted yet'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* The timeline rail, then the phase pads on top of it. */}
      <IsoLink from={{ x: 0.2, y: 1 }} to={{ x: padX('effects') + PAD.w, y: 1 }} color={shades.neutral.edge} dashed />
      {PHASES.map((p) => (
        <IsoPad key={p} x={padX(p)} y={0} {...PAD} tone={step.phase === p ? 'stack' : 'neutral'} label={p} active={step.phase === p} />
      ))}

      <AnimatePresence>
        {present.map((id) => {
          const unit = step.units[id]!
          const lane = LANE[id]
          return (
            <IsoBlock
              key={`unit-${id}`}
              at={at(id)}
              {...(lane.plate ? PLATE : BLOCK)}
              tone={toneOf[unit.state]}
              label={unit.label}
              labelOn={lane.plate ? 'top' : 'front'}
              active={unit.state === 'run' || unit.state === 'dirty'}
              enterFrom={{ x: 0, y: -2, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
