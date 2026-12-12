import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, depth, shades, viewBoxFor, type Point3 } from '../../../iso'
import type { Plate, Step, Zone } from './steps'

/*
 * Floor plan (world units). Back row, left to right on screen: the client, the TCP socket
 * between the two ends, the server. Front row: the event loop ring (under the client), the
 * agent's free-socket pool (under the socket, so a freed socket drops straight into it) and
 * the request handler with req / res (under the server).
 *
 *   client   x 0..3,     y 0..3        socket  x 3.7..6.7, y 0..3      server   x 7.4..10.4, y 0..3
 *   loop     ring (1.5, 5.3), r 1.1    pool    x 3.7..6.7, y 3.8..6.8  handler  x 7.4..10.4, y 3.8..6.8
 *
 * Each zone holds up to three thin plates in rows (labels on top, ~12 chars).
 */
const COLS = 10.4
const ROWS = 7.4

const PADS: Record<Zone, { x: number; y: number; w: number; d: number }> = {
  client: { x: 0, y: 0, w: 3, d: 3 },
  socket: { x: 3.7, y: 0, w: 3, d: 3 },
  server: { x: 7.4, y: 0, w: 3, d: 3 },
  pool: { x: 3.7, y: 3.8, w: 3, d: 3 },
  handler: { x: 7.4, y: 3.8, w: 3, d: 3 },
}
const PAD_TONE: Record<Zone, 'neutral' | 'webapi' | 'macro'> = {
  client: 'neutral',
  socket: 'webapi',
  server: 'neutral',
  pool: 'macro',
  handler: 'neutral',
}
const PAD_LABEL: Record<Zone, string> = {
  client: 'client',
  socket: 'tcp socket',
  server: 'server',
  pool: 'agent pool',
  handler: 'handler',
}
const ZONES: Zone[] = ['client', 'socket', 'server', 'pool', 'handler']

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
      aria-label={`HTTP request scene. ${describe.join('. ')}. Event loop ${step.loop ? 'turning' : 'idle'}.`}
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
