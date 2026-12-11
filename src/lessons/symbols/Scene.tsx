import { AnimatePresence, motion } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../iso'
import type { ObjId, Step, Zone } from './steps'

/*
 * Floor plan (world units):
 *
 *   back row, pads y 0.5..3.7:  user x 0..4 | range x 4.5..8.5 | price x 9..13
 *   front-left:                 symbol registry x 0..5, y 4.6..6.0
 *   Key plates sit in rows at y +0.3, +1.25, +2.2. The probe hovers at z 2.3 over the pad it reads.
 *   Well-known symbols are written @@name, the spec's shorthand for Symbol.name.
 */
const COLS = 13
const ROWS = 7
const PAD_Y = 0.5
const PAD_D = 3.2
const PAD_W = 4
const padX: Record<ObjId, number> = { user: 0, range: 4.5, price: 9 }
const REG = { x: 0, y: 4.6, w: 5, d: 1.4 }

type KeyKind = 'string' | 'symbol' | 'wellknown'
const keys: Record<ObjId, { id: string; label: string; kind: KeyKind }[]> = {
  user: [
    { id: 'name', label: "name: 'Ada'", kind: 'string' },
    { id: 'id', label: '[id]: 42', kind: 'symbol' },
  ],
  range: [
    { id: 'from', label: 'from: 1', kind: 'string' },
    { id: 'to', label: 'to: 3', kind: 'string' },
    { id: 'iter', label: '@@iterator ƒ*', kind: 'wellknown' },
  ],
  price: [
    { id: 'prim', label: '@@toPrimitive ƒ', kind: 'wellknown' },
    { id: 'tag', label: '@@toStringTag', kind: 'wellknown' },
  ],
}
const kindTone: Record<KeyKind, ShadeName> = { string: 'macro', symbol: 'micro', wellknown: 'webapi' }
const plate = { w: 3.6, d: 0.75, h: 0.4 }

function probeX(on: Zone) {
  return on === 'registry' ? REG.x + (REG.w - plate.w) / 2 : padX[on] + (PAD_W - plate.w) / 2
}
function probeY(on: Zone) {
  return on === 'registry' ? REG.y + 0.2 : PAD_Y + 0.2
}

export function Scene({ step }: { step: Step }) {
  const p = step.probe
  const hits = new Set(step.hits ?? [])
  const objs = (['user', 'range', 'price'] as const).filter((o) => step.objects.includes(o))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3.3)}
      className="h-auto w-full"
      role="img"
      aria-label={`Objects: ${objs
        .map((o) => `${o} with keys ${keys[o].map((k) => k.label).join(', ')}`)
        .join('; ')}.${p ? ` ${p.label} reads ${p.on}${p.miss ? ' and finds nothing' : ''}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <AnimatePresence>
        {objs.map((o) => (
          <motion.g key={`pad-${o}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoPad x={padX[o]} y={PAD_Y} w={PAD_W} d={PAD_D} tone="neutral" label={o} active={p?.on === o} />
          </motion.g>
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {objs.flatMap((o) =>
          keys[o].map((k, row) => (
            <IsoBlock
              key={`${o}-${k.id}`}
              at={{ x: padX[o] + 0.2, y: PAD_Y + 0.3 + row * 0.95, z: 0 }}
              {...plate}
              tone={p?.on === o && hits.has(k.id) ? 'stack' : kindTone[k.kind]}
              label={k.label}
              labelOn="top"
              active={p?.on === o && hits.has(k.id)}
              enterFrom={{ x: 0, y: 0, z: 1.5 }}
            />
          )),
        )}
      </AnimatePresence>

      <AnimatePresence>
        {step.registry && (
          <motion.g key="registry" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoPad {...REG} tone="micro" label="global symbol registry" active={p?.on === 'registry'} />
          </motion.g>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {step.registry && (
          <IsoBlock
            key="registry-app"
            at={{ x: REG.x + 0.2, y: REG.y + 0.35, z: 0 }}
            w={REG.w - 0.4}
            d={0.75}
            h={0.4}
            tone={p?.on === 'registry' ? 'stack' : 'micro'}
            label="'app' → Symbol(app)"
            labelOn="top"
            active={p?.on === 'registry'}
          />
        )}
      </AnimatePresence>

      {/* The operation, hovering over what it reads */}
      <AnimatePresence>
        {p && (
          <IsoBlock
            key={`probe-${p.id}`}
            at={{ x: probeX(p.on), y: probeY(p.on), z: 2.3 }}
            {...plate}
            d={1}
            h={0.5}
            tone={p.miss ? 'neutral' : 'stack'}
            label={p.miss ? `${p.label} ✗` : p.label}
            active
            enterFrom={{ x: 0, y: 0, z: 2 }}
            exitTo={{ x: 0, y: 0, z: 2 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
