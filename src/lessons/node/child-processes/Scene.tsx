import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, depth, shades, viewBoxFor, type Point3 } from '../../../iso'
import type { Plate, Step, Zone } from './steps'

/*
 * Floor plan (world units). Back row, left to right on screen: the parent process (our
 * script), the three stdio pipes between the processes, the child process. Front row: the
 * parent's event loop ring, exec's output buffer (under the pipes it reads from) and the exit
 * status the OS reports back (under the child).
 *
 *   parent   x 0..3,     y 0..3        pipes   x 3.7..6.7, y 0..3      child    x 7.4..10.4, y 0..3
 *   loop     ring (1.5, 5.3), r 1.1    buffer  x 3.7..6.7, y 3.8..6.8  status   x 7.4..10.4, y 3.8..6.8
 *
 * Each zone holds up to three thin plates in rows (labels on top, ~12 chars).
 */
const COLS = 10.4
const ROWS = 7.4

const PADS: Record<Zone, { x: number; y: number; w: number; d: number }> = {
  parent: { x: 0, y: 0, w: 3, d: 3 },
  pipes: { x: 3.7, y: 0, w: 3, d: 3 },
  child: { x: 7.4, y: 0, w: 3, d: 3 },
  buffer: { x: 3.7, y: 3.8, w: 3, d: 3 },
  status: { x: 7.4, y: 3.8, w: 3, d: 3 },
}
const PAD_TONE: Record<Zone, 'neutral' | 'webapi' | 'macro'> = {
  parent: 'neutral',
  pipes: 'webapi',
  child: 'webapi',
  buffer: 'macro',
  status: 'neutral',
}
const PAD_LABEL: Record<Zone, string> = {
  parent: 'parent',
  pipes: 'stdio pipes',
  child: 'child process',
  buffer: 'exec buffer',
  status: 'exit status',
}
const ZONES: Zone[] = ['parent', 'pipes', 'child', 'buffer', 'status']

const PLATE = { w: 2.8, d: 0.7, h: 0.22 }
const ROW = 0.92

function plateAt(zone: Zone, i: number): Point3 {
  const p = PADS[zone]
  return { x: p.x + 0.1, y: p.y + 0.3 + i * ROW, z: 0 }
}
function centre(zone: Zone): Point3 {
  const p = PADS[zone]
  return { x: p.x + p.w / 2, y: p.y + p.d / 2, z: 0.6 }
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const focus = new Set(step.focus ?? [])
  const placed: { plate: Plate; at: Point3 }[] = []
  for (const zone of ZONES) {
    ;(step.zones[zone] ?? []).forEach((plate, i) => placed.push({ plate, at: plateAt(zone, i) }))
  }
  placed.sort((a, b) => depth(a.at) - depth(b.at))

  const describe = ZONES.map((z) => `${PAD_LABEL[z]}: ${(step.zones[z] ?? []).map((p) => p.label).join(', ') || 'empty'}`)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Child process scene. ${describe.join('. ')}. Parent event loop ${step.loop ? 'turning' : 'idle'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {ZONES.map((z) => (
        <IsoPad key={`pad-${z}`} {...PADS[z]} tone={PAD_TONE[z]} label={PAD_LABEL[z]} active={focus.has(z)} />
      ))}
      <IsoRing cx={1.5} cy={5.3} r={1.1} spinning={step.loop} label="event loop" />

      <AnimatePresence>
        {placed.map(({ plate, at }) => {
          const from = plate.from ? centre(plate.from) : undefined
          return (
            <IsoBlock
              key={`plate-${plate.id}`}
              at={at}
              {...PLATE}
              tone={plate.tone}
              label={plate.label}
              labelOn="top"
              active={plate.active}
              enterFrom={from ? { x: from.x - at.x - 1.4, y: from.y - at.y - 0.35, z: 1 } : undefined}
            />
          )
        })}
      </AnimatePresence>

      <AnimatePresence>
        {step.arrow && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={centre(step.arrow.from)}
            to={centre(step.arrow.to)}
            color={shades[step.arrow.tone].top}
            arc={1.4}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
