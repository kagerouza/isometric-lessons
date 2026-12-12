import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { BarState, StageId, StageState, Step } from './steps'

/*
 * Floor plan (world units), 11 × 8.
 *
 *   pipeline (back row)   y 0.3..1.6   four stage pads, w 2.4 each:
 *                                      style x 0.3 · layout x 2.95 · paint x 5.6 · composite x 8.25
 *                                      a lit stage is a plate on its pad (inset 0.1), label on top (≤ 9 chars)
 *   page                  x 0.3..6.5,  y 2.8..6.6   three bars, y 3.1 / 4.2 / 5.3, width scales with px
 *   forced layouts        x 6.9..10.65, y 2.8..6.6  one coral plate per forced layout, rows y 3.0 / 3.9 / 4.8 / 5.7
 *
 * Everything is thin (h ≤ 0.3), and the only plates that rise sit on the back row, so no label is hidden.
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

const barTone: Record<BarState, ShadeName> = { idle: 'neutral', write: 'stack', read: 'micro', forced: 'webapi' }
const stageTone = (state: StageState): ShadeName =>
  state === 'forced' ? 'webapi' : state === 'frame' ? 'macro' : state === 'dirty' ? 'stack' : 'micro'

/** Full content width (784 px) maps to 5.8 units; 100 px to about 1.6. */
const barW = (px: number) => 1 + (px / 784) * 4.8

export function Scene({ step }: { step: Step }) {
  const { bars, stages, forced } = step
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Bars ${bars.map((b) => `${b.px}px ${b.state}`).join(', ')}. Layout: ${stages.layout.state}. Forced layouts so far: ${forced.length}.`}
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
            tone={stageTone(stages[s.id].state)}
            label={stages[s.id].label}
            labelOn="top"
            active={stages[s.id].state === 'forced'}
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <IsoPad x={0.3} y={2.8} w={6.2} d={3.8} tone="neutral" label="page" />
      {bars.map((b, i) => (
        <IsoBlock
          key={`bar-${i}`}
          at={{ x: 0.6, y: 3.1 + i * 1.1, z: 0 }}
          w={barW(b.px)}
          d={0.8}
          h={0.18}
          tone={barTone[b.state]}
          label={`${b.px}px`}
          labelOn="top"
          active={b.state !== 'idle'}
        />
      ))}

      <IsoPad x={6.9} y={2.8} w={3.75} d={3.8} tone="webapi" label="forced layouts" active={forced.length > 0} />
      <AnimatePresence>
        {forced.map((n, i) => (
          <IsoBlock
            key={`forced-${n}`}
            at={{ x: 7.1, y: 3.0 + i * 0.9, z: 0 }}
            w={3.35}
            d={0.7}
            h={0.3}
            tone="webapi"
            label={`forced · ${n}`}
            labelOn="top"
            enterFrom={{ x: -4, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
