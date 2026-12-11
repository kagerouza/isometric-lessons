import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { PartState, ResultId, Step } from './steps'

/*
 * Floor plan (world units). The signature of first<T> sits on the floor's anti-diagonal, so it
 * reads left to right at one screen height: parameter → slot T → return type. The variables each
 * call declares sit on plates in a second row in front of it.
 *
 *   parameter   centre (2.6, 6.0), w 3
 *   slot T      centre (5.0, 3.6), w 2.6 (a dashed pad; a thin plate when empty, a block when filled)
 *   return      centre (7.4, 1.2), w 3
 *   results     n (2.6, 9.4) · s (5.2, 6.8) · b (7.8, 4.2) · lost (10.4, 1.6), plates w 2.6
 */
const COLS = 12
const ROWS = 10.4
const BLOCK = { w: 3, d: 1.4, h: 0.7 }
const SLOT = { w: 2.6, d: 1.4, h: 0.7 }
const EMPTY = { w: 2.6, d: 1.4, h: 0.2 }
const PLATE = { w: 2.6, d: 1.2, h: 0.25 }

const PARAM = { x: 2.6, y: 6.0 }
const SLOT_C = { x: 5.0, y: 3.6 }
const RET = { x: 7.4, y: 1.2 }
const RESULT: Record<ResultId, { x: number; y: number }> = {
  n: { x: 2.6, y: 9.4 },
  s: { x: 5.2, y: 6.8 },
  b: { x: 7.8, y: 4.2 },
  lost: { x: 10.4, y: 1.6 },
}

const toneOf: Record<PartState, ShadeName> = {
  idle: 'neutral',
  focus: 'stack',
  type: 'macro',
  ok: 'micro',
  error: 'webapi',
}

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })
const at = (c: { x: number; y: number }) => ({ ...c, z: 0 })

export function Scene({ step }: { step: Step }) {
  const { param, slot, ret, flow, results, target } = step
  const empty = slot.label === 'T' || slot.label === 'any'
  const linkColor = flow ? shades.stack.top : shades.neutral.edge

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Signature: ${param.label}, slot ${slot.label}, ${ret.label}. Declared: ${
        results.map((r) => r.label).join(', ') || 'nothing yet'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad {...corner(SLOT_C, SLOT)} w={SLOT.w} d={SLOT.d} tone={slot.state === 'idle' ? 'neutral' : toneOf[slot.state]} active={!empty} />
      {(Object.keys(RESULT) as ResultId[]).map((id) => (
        <IsoPad key={`spot-${id}`} {...corner(RESULT[id], PLATE)} w={PLATE.w} d={PLATE.d} tone="neutral" />
      ))}

      {/* Links first, so the blocks cover their ends. */}
      <AnimatePresence>
        <IsoLink key="link-param" from={at(PARAM)} to={at(SLOT_C)} color={linkColor} active={flow} dashed={!flow} />
        <IsoLink key="link-ret" from={at(SLOT_C)} to={at(RET)} color={linkColor} active={flow} dashed={!flow} />
        {target && <IsoLink key={`link-to-${target}`} from={at(RET)} to={at(RESULT[target])} color={shades.stack.top} active />}
      </AnimatePresence>

      <IsoBlock at={corner(RET, BLOCK)} {...BLOCK} tone={toneOf[ret.state]} label={ret.label} active={ret.state === 'focus'} />
      <IsoBlock
        at={corner(SLOT_C, empty ? EMPTY : SLOT)}
        {...(empty ? EMPTY : SLOT)}
        tone={toneOf[slot.state]}
        label={slot.label}
        labelOn={empty ? 'top' : 'front'}
        active={slot.state === 'focus'}
      />
      <IsoBlock at={corner(PARAM, BLOCK)} {...BLOCK} tone={toneOf[param.state]} label={param.label} active={param.state === 'focus' || param.state === 'error'} />

      <AnimatePresence>
        {results.map((r) => (
          <IsoBlock
            key={`result-${r.id}`}
            at={corner(RESULT[r.id], PLATE)}
            {...PLATE}
            tone={toneOf[r.state]}
            label={r.label}
            labelOn="top"
            active={r.state === 'focus' || r.state === 'error'}
            enterFrom={{ x: 0, y: 0, z: 2 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
