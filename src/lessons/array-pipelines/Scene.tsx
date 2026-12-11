import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, depth, shades, viewBoxFor, type Point3 } from '../../iso'
import type { Item, Step, Zone } from './steps'

/*
 * Floor plan (world units): a conveyor running along +x, one station per column.
 *
 *   orders   x 0..2.6     four rows (y 0.3, 1.7, 3.1, 4.5), one per order
 *   filter   x 3.0..5.6   the new array filter builds
 *   map      x 6.0..8.6   the new array map builds (totals)
 *   reduce   x 9.0..11.6  the accumulator, on row 1
 */
const COLS = 11.6
const ROWS = 6.4

const PAD_W = 2.6
const PAD_D = 5.9
const zoneX: Record<Zone, number> = { orders: 0, filter: 3, map: 6, reduce: 9 }
const zoneTone = { orders: 'neutral', filter: 'micro', map: 'macro', reduce: 'stack' } as const
const zoneLabel: Record<Zone, string> = { orders: 'orders', filter: '.filter', map: '.map', reduce: '.reduce' }

const BLOCK = { w: 2.2, d: 1.1, h: 0.5 }
const rowY = (row: number) => 0.3 + row * 1.4

const at = (zone: Zone, row: number): Point3 => ({ x: zoneX[zone] + 0.2, y: rowY(row), z: 0 })
/** Arrow anchor: centre of a block's top face. */
const anchor = (zone: Zone, row: number): Point3 => ({
  x: zoneX[zone] + 0.2 + BLOCK.w / 2,
  y: rowY(row) + BLOCK.d / 2,
  z: BLOCK.h,
})

interface Placed {
  key: string
  item: Item
  zone: Zone
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const focus = new Set(step.focus ?? [])
  const placed: Placed[] = [
    ...step.orders.map((item) => ({ key: `orders-${item.id}`, item, zone: 'orders' as const })),
    ...step.filtered.map((item) => ({ key: `filter-${item.id}`, item, zone: 'filter' as const })),
    ...step.mapped.map((item) => ({ key: `map-${item.id}`, item, zone: 'map' as const })),
    ...(step.acc ? [{ key: `reduce-${step.acc.id}`, item: step.acc, zone: 'reduce' as const }] : []),
  ].sort((p, q) => depth(at(p.zone, p.item.row)) - depth(at(q.zone, q.item.row)))

  const used = new Set<Zone>(placed.map((p) => p.zone))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Array pipeline. orders: ${step.orders.map((o) => o.id).join(', ')}. filter output: ${
        step.filtered.map((o) => o.id).join(', ') || 'none'
      }. map output: ${step.mapped.map((m) => m.label).join(', ') || 'none'}.${
        step.acc ? ` Accumulator ${step.acc.label}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {(Object.keys(zoneX) as Zone[]).map((z) => (
        <IsoPad
          key={`pad-${z}`}
          x={zoneX[z]}
          y={0}
          w={PAD_W}
          d={PAD_D}
          tone={zoneTone[z]}
          label={zoneLabel[z]}
          active={used.has(z)}
        />
      ))}

      <AnimatePresence>
        {placed.map(({ key, item, zone }) => (
          <IsoBlock
            key={key}
            at={at(zone, item.row)}
            w={BLOCK.w}
            d={BLOCK.d}
            h={zone === 'reduce' ? 0.7 : BLOCK.h}
            tone={item.tone}
            label={item.label}
            labelOn="top"
            active={focus.has(key)}
            // Blocks slide in from the station to their left; dropped or discarded ones lift away.
            enterFrom={zone === 'orders' ? { x: 0, y: 0, z: 2 } : { x: -3, y: 0, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {step.moves.map((m, i) => (
          <IsoArrow
            key={`move-${stepIndex}-${i}`}
            from={anchor(...m.from)}
            to={anchor(...m.to)}
            color={shades.stack.left}
            arc={0.8}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
