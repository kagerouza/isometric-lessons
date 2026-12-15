import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, depth, viewBoxFor, type Point3, type ShadeName } from '../../iso'
import { STATIONS, type Step } from './steps'

/*
 * Floor plan (world units):
 *
 *   six station pads along +x, x = i * 2.6, w 2.4, y 0..4.1:
 *     input · null? · bool→num · obj→prim · str→num · compare
 *   lane 0 (left operand)  y 0.3..1.5   lane 1 (right operand)  y 2.6..3.8
 *   a value's earlier forms are thin plates at the stations that changed it; the value itself is a block
 *   console pad   x 0..15.4, y 5..8.3   one plate per printed value, three per row (rows at y 5.3 and 7)
 */
const STEP_X = 2.6
const PAD_W = 2.4
const COLS = STEP_X * (STATIONS.length - 1) + PAD_W
const ROWS = 9
const STATION_D = 4.1
const LANE_Y = [0.3, 2.6]
const VAL = { w: 2.2, d: 1.2 }
const OUT = { y: 5, d: 3.3 }
const ROW_Y = [5.3, 7]
const PER_ROW = 3

/** Width a result plate needs for its label at 11.5 px (0.62 em per char, ~35.8 px per x unit). */
const plateW = (label: string) => Math.max(2.2, ([...label].length * 0.62 * 11.5) / 35.78 + 0.5)

interface Item {
  key: string
  at: Point3
  w: number
  d: number
  h: number
  tone: ShadeName
  label: string
  top?: boolean
  enterFrom?: Point3
  active?: boolean
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const used = new Set(step.lanes.flatMap((lane) => lane.map((m) => m.st)))
  const items: Item[] = []

  step.lanes.forEach((lane, l) => {
    lane.forEach((m, k) => {
      const last = k === lane.length - 1
      const x = m.st * STEP_X + 0.1
      items.push({
        key: `s${stepIndex}-l${l}-${m.st}`,
        at: { x, y: LANE_Y[l], z: 0 },
        ...VAL,
        h: last ? 0.5 : 0.15,
        tone: last ? (step.focus.includes(l as 0 | 1) ? 'stack' : 'macro') : 'neutral',
        label: m.label,
        top: !last,
        // The value itself rolls in from the input station along its lane.
        enterFrom: last ? { x: -m.st * STEP_X, y: 0, z: 0 } : { x: 0, y: 0, z: 1 },
        active: last && step.focus.includes(l as 0 | 1),
      })
    })
  })

  let cx = 0.2
  step.results.forEach((r, k) => {
    if (k % PER_ROW === 0) cx = 0.2
    const w = plateW(r.label)
    items.push({
      key: `s${stepIndex}-r${k}`,
      at: { x: cx, y: ROW_Y[Math.floor(k / PER_ROW)], z: 0 },
      w,
      d: 1,
      h: 0.4,
      tone: r.tone,
      label: r.label,
      enterFrom: { x: 0, y: -1, z: 1.5 },
    })
    cx += w + 0.25
  })

  items.sort((a, b) => depth(a.at) - depth(b.at))

  const describe = (l: 0 | 1) => step.lanes[l].map((m) => m.label).join(' → ')
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Equality scene. Left value: ${describe(0) || 'none'}. Right value: ${describe(1) || 'none'}. Printed: ${step.results
        .map((r) => r.label)
        .join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {STATIONS.map((name, i) => (
        <IsoPad
          key={name}
          x={i * STEP_X}
          y={0}
          w={PAD_W}
          d={STATION_D}
          tone={i === STATIONS.length - 1 ? 'micro' : 'neutral'}
          label={name}
          active={used.has(i)}
        />
      ))}
      <IsoPad x={0} y={OUT.y} w={COLS} d={OUT.d} tone="neutral" label="console.log" active />

      <AnimatePresence>
        {items.map((it) => (
          <IsoBlock
            key={it.key}
            at={it.at}
            w={it.w}
            d={it.d}
            h={it.h}
            tone={it.tone}
            label={it.label}
            labelOn={it.top ? 'top' : 'front'}
            enterFrom={it.enterFrom}
            active={it.active}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
