import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Edge, HeapNode, Lane, NodeId, Step } from './steps'

/*
 * Floor plan (world units), 12 × 8. One lane per leak. Lanes step (+x, −y/2) so they read level on screen, and their
 * x ranges never overlap. In each lane the root (a thin plate) sits on the back row and what it holds sits in front
 * of it, joined by links on the floor. Everything is a thin plate labelled on top, with gaps wide enough that the
 * links between them stay visible and nothing hides a label.
 *
 *   lane       x            y          contents (back → front)
 *   cache      0.3 .. 5.0   3.2 .. 7.4 Map | WeakMap plates, then key a | key b
 *   listener   5.3 .. 8.5   1.6 .. 5.8 bus plate, onTick, view
 *   timer      8.7 .. 11.9  0.0 .. 4.2 timers plate, interval cb, data
 *
 * Node ids stay the same across steps, so a collected object drops out of the floor where it stood.
 */
const COLS = 12
const ROWS = 8

interface Spot {
  x: number
  y: number
  w: number
  d: number
  h: number
}

const LANES: Record<Lane, { x: number; y: number; w: number; label: string }> = {
  cache: { x: 0.3, y: 3.2, w: 4.7, label: 'cache' },
  listener: { x: 5.3, y: 1.6, w: 3.2, label: 'listener' },
  timer: { x: 8.7, y: 0, w: 3.2, label: 'timer' },
}
const LANE_D = 4.2

const plate = (lane: Lane, dx: number, w: number): Spot => ({
  x: LANES[lane].x + dx,
  y: LANES[lane].y + 0.2,
  w,
  d: 0.9,
  h: 0.25,
})
const block = (lane: Lane, dx: number, dy: number, w: number, h: number): Spot => ({
  x: LANES[lane].x + dx,
  y: LANES[lane].y + dy,
  w,
  d: 0.9,
  h,
})

const SPOTS: Record<NodeId, Spot> = {
  map: plate('cache', 0.2, 2.0),
  weakmap: plate('cache', 2.5, 2.0),
  a: block('cache', 0.2, 3.0, 2.0, 0.25),
  b: block('cache', 2.5, 3.0, 2.0, 0.25),
  bus: plate('listener', 0.2, 2.8),
  onTick: block('listener', 0.2, 1.6, 2.8, 0.25),
  view: block('listener', 0.2, 3.0, 2.8, 0.25),
  timers: plate('timer', 0.2, 2.8),
  cb: block('timer', 0.2, 1.6, 2.8, 0.25),
  data: block('timer', 0.2, 3.0, 2.8, 0.25),
}

const TONE: Record<HeapNode['state'], ShadeName> = {
  root: 'neutral',
  alive: 'macro',
  focus: 'stack',
  leak: 'webapi',
  loose: 'macro',
  freed: 'micro',
}

function edgeColor(e: Edge): string {
  if (e.path) return shades.webapi.left
  if (e.weak) return shades.neutral.edge
  return shades.macro.left
}

export function Scene({ step }: { step: Step }) {
  const { nodes, edges, lane, gc } = step
  const leaks = nodes.filter((nd) => nd.state === 'leak')
  // The deepest leak in each lane gets the ring: that is the object the program wanted gone.
  const ringed = (['cache', 'listener', 'timer'] as Lane[])
    .map((l) => leaks.filter((nd) => laneOf(nd.id) === l).slice(-1)[0])
    .filter((nd): nd is HeapNode => !!nd)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${gc ? 'After gc. ' : ''}${nodes.map((nd) => `${nd.label}: ${nd.state}`).join(', ')}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {(Object.keys(LANES) as Lane[]).map((l) => (
        <IsoPad
          key={`lane-${l}`}
          x={LANES[l].x}
          y={LANES[l].y}
          w={LANES[l].w}
          d={LANE_D}
          tone="macro"
          label={gc && l === lane ? `${LANES[l].label} · after gc` : LANES[l].label}
          active={l === lane}
        />
      ))}

      {ringed.map((nd) => {
        const s = SPOTS[nd.id]
        return <IsoRing key={`ring-${nd.id}`} cx={s.x + s.w / 2} cy={s.y + s.d / 2} r={0.9} spinning={false} tone="alert" />
      })}

      <AnimatePresence>
        {edges.map((e) => {
          const a = SPOTS[e.from]
          const b = SPOTS[e.to]
          return (
            <IsoLink
              key={`edge-${e.from}-${e.to}`}
              from={{ x: a.x + a.w / 2, y: a.y + a.d, z: 0 }}
              to={{ x: b.x + b.w / 2, y: b.y, z: 0 }}
              color={edgeColor(e)}
              dashed={e.weak}
              active={e.path}
            />
          )
        })}
      </AnimatePresence>

      {(Object.keys(LANES) as Lane[]).map((l) => (
        <AnimatePresence key={`nodes-${l}`}>
          {nodes
            .filter((nd) => laneOf(nd.id) === l)
            .map((nd) => {
              const s = SPOTS[nd.id]
              return (
                <IsoBlock
                  key={`${l}-${nd.id}`}
                  at={{ x: s.x, y: s.y, z: 0 }}
                  w={s.w}
                  d={s.d}
                  h={s.h}
                  tone={TONE[nd.state]}
                  label={nd.label}
                  labelOn="top"
                  active={nd.state === 'focus' || nd.state === 'leak'}
                  enterFrom={{ x: 0, y: -0.8, z: 1 }}
                  exitTo={{ x: 0, y: 0.6, z: -0.4 }}
                />
              )
            })}
        </AnimatePresence>
      ))}
    </svg>
  )
}

function laneOf(id: NodeId): Lane {
  if (id === 'map' || id === 'weakmap' || id === 'a' || id === 'b') return 'cache'
  if (id === 'bus' || id === 'onTick' || id === 'view') return 'listener'
  return 'timer'
}
