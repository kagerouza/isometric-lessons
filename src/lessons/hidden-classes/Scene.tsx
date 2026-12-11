import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, depth, floor, shades, toIso, viewBoxFor, type Point3 } from '../../iso'
import type { ObjId, ShapeId, Step } from './steps'

/*
 * Floor plan (world units):
 *
 *   transition tree   x 0..13.2, y 0..4.2
 *       M0 at (0.2, 1.6); x-first row y 0.4: M1 x 3.6, M2 x 7.0, M5 x 10.4
 *                         y-first row y 2.8: M3 x 3.6, M4 x 7.0
 *   objects           x 0..6,    y 5.2..8.4   (2 × 2 plates)
 *   inline cache      x 7..13.2, y 5.2..8.4   (state plate + 4 cache slots)
 */
const COLS = 13.2
const ROWS = 9.4

const SHAPE = { w: 2.6, d: 1.1, h: 0.5 }
const shapeAt: Record<ShapeId, Point3> = {
  M0: { x: 0.2, y: 1.6, z: 0 },
  M1: { x: 3.6, y: 0.4, z: 0 },
  M2: { x: 7.0, y: 0.4, z: 0 },
  M5: { x: 10.4, y: 0.4, z: 0 },
  M3: { x: 3.6, y: 2.8, z: 0 },
  M4: { x: 7.0, y: 2.8, z: 0 },
}
const shapeKeys: Record<ShapeId, string> = {
  M0: '{}',
  M1: '{x}',
  M2: '{x,y}',
  M3: '{y}',
  M4: '{y,x}',
  M5: '{x,y,z}',
}
const transitions: { from: ShapeId; to: ShapeId; key: string }[] = [
  { from: 'M0', to: 'M1', key: '+x' },
  { from: 'M1', to: 'M2', key: '+y' },
  { from: 'M2', to: 'M5', key: '+z' },
  { from: 'M0', to: 'M3', key: '+y' },
  { from: 'M3', to: 'M4', key: '+x' },
]
const shapeTop = (s: ShapeId): Point3 => ({
  x: shapeAt[s].x + SHAPE.w / 2,
  y: shapeAt[s].y + SHAPE.d / 2,
  z: SHAPE.h,
})

const OBJ_PAD = { x: 0, y: 5.2, w: 6, d: 3.2 }
const IC_PAD = { x: 7, y: 5.2, w: 6.2, d: 3.2 }
const OBJ = { w: 2.7, d: 1.1, h: 0.4 }
const objAt: Record<ObjId, Point3> = {
  a: { x: 0.2, y: 5.5, z: 0 },
  b: { x: 3.1, y: 5.5, z: 0 },
  c: { x: 0.2, y: 6.9, z: 0 },
  d: { x: 3.1, y: 6.9, z: 0 },
}
const SLOT = { w: 1.3, d: 1.1 }
const slotAt = (i: number): Point3 => ({ x: IC_PAD.x + 0.2 + i * 1.5, y: 6.9, z: 0 })

const sortedShapes = (ids: ShapeId[]) => [...ids].sort((p, q) => depth(shapeAt[p]) - depth(shapeAt[q]))

export function Scene({ step }: { step: Step }) {
  const ic = step.ic
  const focusObj = step.objs.find((o) => o.id === step.focus)

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`Shapes: ${step.shapes.map((s) => `${s} ${shapeKeys[s]}`).join(', ')}. Objects: ${step.objs
        .map((o) => `${o.name} on ${o.shape}`)
        .join(', ')}.${ic ? ` Inline cache at o.x is ${ic.state}${ic.cached.length ? `, holding ${ic.cached.join(', ')}` : ''}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0} y={0} w={COLS} d={4.2} tone="macro" label="shapes (V8 maps)" active={!ic} />
      <IsoPad {...OBJ_PAD} tone="micro" label="objects" active={!!step.focus} />
      <AnimatePresence>
        {ic && (
          <motion.g key="ic-pad" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoPad {...IC_PAD} tone="neutral" label="cache at o.x" active />
          </motion.g>
        )}
      </AnimatePresence>

      {/* Transitions between shapes */}
      <AnimatePresence>
        {transitions
          .filter((t) => step.shapes.includes(t.to))
          .map((t) => (
            <IsoArrow
              key={`tr-${t.from}-${t.to}`}
              from={{ x: shapeAt[t.from].x + SHAPE.w, y: shapeAt[t.from].y + SHAPE.d / 2, z: 0.3 }}
              to={{ x: shapeAt[t.to].x, y: shapeAt[t.to].y + SHAPE.d / 2, z: 0.3 }}
              color={shades.macro.edge}
              arc={0.5}
            />
          ))}
      </AnimatePresence>
      {transitions
        .filter((t) => step.shapes.includes(t.to))
        .map((t) => {
          const a = shapeAt[t.from]
          const b = shapeAt[t.to]
          const p = toIso({ x: (a.x + SHAPE.w + b.x) / 2, y: (a.y + b.y) / 2 + SHAPE.d / 2, z: 1.15 })
          return (
            <motion.text
              key={`trl-${t.from}-${t.to}`}
              x={p.sx}
              y={p.sy}
              textAnchor="middle"
              fill={floor.label}
              fontFamily="var(--font-mono)"
              fontSize={12}
              fontWeight={600}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {t.key}
            </motion.text>
          )
        })}

      {/* Shapes, back to front */}
      <AnimatePresence>
        {sortedShapes(step.shapes).map((s) => (
          <IsoBlock
            key={`shape-${s}`}
            at={shapeAt[s]}
            {...SHAPE}
            tone={step.fresh === s ? 'stack' : 'macro'}
            label={`${s} ${shapeKeys[s]}`}
            active={step.fresh === s}
            enterFrom={{ x: 0, y: 0, z: 2 }}
          />
        ))}
      </AnimatePresence>

      {/* Objects: each labelled with the shape it points at */}
      <AnimatePresence>
        {step.objs.map((o) => (
          <IsoBlock
            key={`obj-${o.id}`}
            at={objAt[o.id]}
            {...OBJ}
            tone={step.focus === o.id ? 'stack' : 'micro'}
            label={`${o.name} → ${o.shape}`}
            labelOn="top"
            active={step.focus === o.id}
          />
        ))}
      </AnimatePresence>

      {/* Inline cache: state plate, then four slots */}
      <AnimatePresence>
        {ic && (
          <IsoBlock
            key="ic-state"
            at={{ x: IC_PAD.x + 0.2, y: 5.5, z: 0 }}
            w={5.8}
            d={1}
            h={0.35}
            tone={ic.state === 'monomorphic' ? 'micro' : 'neutral'}
            label={ic.state}
            labelOn="top"
          />
        )}
        {ic &&
          [0, 1, 2, 3].map((i) =>
            ic.cached[i] ? null : (
              <IsoBlock key={`ic-empty-${i}`} at={slotAt(i)} {...SLOT} h={0.08} tone="neutral" enterFrom={{ x: 0, y: 0, z: 0 }} />
            ),
          )}
        {ic &&
          ic.cached.map((s, i) => {
            const isNew = ic.miss && i === ic.cached.length - 1
            const isHit = ic.hit === s
            return (
              <IsoBlock
                key={`ic-${s}`}
                at={slotAt(i)}
                {...SLOT}
                h={0.45}
                tone={isNew ? 'stack' : isHit ? 'micro' : 'macro'}
                label={s}
                active={isNew || isHit}
              />
            )
          })}
      </AnimatePresence>

      {/* The focused object's pointer to its shape */}
      <AnimatePresence>
        {focusObj && (
          <IsoArrow
            key={`ptr-${focusObj.id}-${focusObj.shape}`}
            from={{ x: objAt[focusObj.id].x + OBJ.w / 2, y: objAt[focusObj.id].y + OBJ.d / 2, z: OBJ.h }}
            to={shapeTop(focusObj.shape)}
            color={shades.stack.top}
            arc={1.8}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
