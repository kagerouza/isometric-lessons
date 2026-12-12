import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { StageId, StageState, Step } from './steps'

/*
 * Floor plan (world units), 11 × 8.
 *
 *   pipeline (back row)   y 0.3..1.6   four stage pads, w 2.4 each:
 *                                      style x 0.3 · layout x 2.95 · paint x 5.6 · composite x 8.25
 *                                      a lit stage is a plate on its pad (inset 0.1), label on top (≤ 9 chars)
 *   page                  x 0.3..6.5,  y 2.8..6.6
 *     fast                y 3.2, w 2.0, raised to z 0.5 (its own layer); a dashed outline on the floor marks its
 *                         layout box, which never moves. On the back row so its height hides nothing.
 *     slow                y 4.9, w 2.0, flat on the floor (painted into the root layer)
 *                         both move right 0.06 units per px (30 px → 1.8)
 *   layers                x 6.9..10.65, y 2.8..6.6   fast's layer (sky, raised, back) and the root layer (slate, front)
 */
const COLS = 11
const ROWS = 8

const STAGES: { id: StageId; x: number }[] = [
  { id: 'style', x: 0.3 },
  { id: 'layout', x: 2.95 },
  { id: 'paint', x: 5.6 },
  { id: 'composite', x: 8.25 },
]
const STAGE_W = 2.4
const stageTone: Record<StageState, ShadeName> = {
  idle: 'neutral',
  run: 'stack',
  forced: 'webapi',
  skip: 'micro',
  frame: 'macro',
}

const BOX_X = 0.6
const PX = 0.06
const LAYER_Z = 0.5

export function Scene({ step }: { step: Step }) {
  const { fast, slow, stages, memory } = step
  const slowForced = slow.focus && stages.layout.state === 'forced'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`fast moved ${fast.dx}px by transform, offsetLeft ${fast.offsetLeft}. slow moved ${slow.dx}px by left, offsetLeft ${slow.offsetLeft}. Layout: ${stages.layout.state}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {STAGES.map((s) => (
        <IsoPad key={`pad-${s.id}`} x={s.x} y={0.3} w={STAGE_W} d={1.3} tone="macro" label={s.id} active={stages[s.id].label !== ''} />
      ))}
      <AnimatePresence>
        {STAGES.filter((s) => stages[s.id].label !== '').map((s) => (
          <IsoBlock
            key={`stage-${s.id}`}
            at={{ x: s.x + 0.1, y: 0.45, z: 0 }}
            w={STAGE_W - 0.2}
            d={1}
            h={0.25}
            tone={stageTone[stages[s.id].state]}
            label={stages[s.id].label}
            labelOn="top"
            active={stages[s.id].state === 'run' || stages[s.id].state === 'forced'}
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <IsoPad x={0.3} y={2.8} w={6.2} d={3.8} tone="neutral" label="page" />
      {/* fast's layout box: where offsetLeft says it is */}
      <IsoPad x={BOX_X} y={3.2} w={2} d={1.2} tone="neutral" />
      <IsoBlock
        key="page-fast"
        at={{ x: BOX_X + fast.dx * PX, y: 3.2, z: LAYER_Z }}
        w={2}
        d={1.2}
        h={0.2}
        tone={fast.focus ? 'stack' : 'macro'}
        label={`fast · ${fast.offsetLeft}`}
        labelOn="top"
        active={fast.focus}
      />
      <IsoBlock
        key="page-slow"
        at={{ x: BOX_X + slow.dx * PX, y: 4.9, z: 0 }}
        w={2}
        d={1.2}
        h={0.2}
        tone={slowForced ? 'webapi' : slow.focus ? 'stack' : 'neutral'}
        label={`slow · ${slow.offsetLeft}`}
        labelOn="top"
        active={slow.focus}
      />

      <IsoPad x={6.9} y={2.8} w={3.75} d={3.8} tone="macro" label="layers" />
      <IsoBlock
        key="layer-fast"
        at={{ x: 7.1, y: 3.2, z: LAYER_Z }}
        w={3.35}
        d={1.2}
        h={0.2}
        tone={memory ? 'webapi' : 'macro'}
        label={memory ? 'fast · ~25 KB' : 'fast layer'}
        labelOn="top"
        active={memory}
      />
      <IsoBlock
        key="layer-root"
        at={{ x: 7.1, y: 4.9, z: 0 }}
        w={3.35}
        d={1.2}
        h={0.2}
        tone="neutral"
        label="root · slow"
        labelOn="top"
      />
    </svg>
  )
}
