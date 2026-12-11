import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { PartState, Step } from './steps'

/*
 * Floor plan (world units). The constraint is a gate plate straight behind the slot (same screen
 * column, one step back). The slot and the type that comes out sit level on the anti-diagonal.
 * The front row holds what is checked against the gate: the call's arguments, or the key plates
 * that keyof produces.
 *
 *   gate     centre (2.6, 3.2), w 4.2 (thin plate)
 *   slot     centre (4.2, 4.8), w 3.4
 *   result   centre (7.6, 1.4), w 4.4 (thin plate)
 *   row      (4.0, 9.0) · (6.6, 6.4) · (9.2, 3.8), w 2.6
 */
const COLS = 10.6
const ROWS = 10
const GATE = { w: 4.2, d: 1.2, h: 0.25 }
const SLOT = { w: 3.4, d: 1.4, h: 0.7 }
const EMPTY = { w: 3.4, d: 1.4, h: 0.2 }
const RESULT = { w: 4.4, d: 1.2, h: 0.3 }
const ITEM = { w: 2.6, d: 1.4, h: 0.6 }

const GATE_C = { x: 2.6, y: 3.2 }
const SLOT_C = { x: 4.2, y: 4.8 }
const RESULT_C = { x: 7.6, y: 1.4 }
const ROW_C = [
  { x: 4.0, y: 9.0 },
  { x: 6.6, y: 6.4 },
  { x: 9.2, y: 3.8 },
]

const toneOf: Record<PartState, ShadeName> = {
  idle: 'neutral',
  focus: 'stack',
  type: 'macro',
  ok: 'micro',
  error: 'webapi',
}

const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })
const at = (c: { x: number; y: number }) => ({ ...c, z: 0 })
const lineColor = (s: PartState) =>
  s === 'error' ? shades.webapi.top : s === 'focus' ? shades.stack.top : s === 'ok' ? shades.micro.left : shades.macro.left

export function Scene({ step }: { step: Step }) {
  const { gate, slot, result, row } = step
  const empty = slot?.state === 'idle'
  // Arguments feed the slot; key plates (no slot on the floor) hang off the keyof gate.
  const hub = slot ? SLOT_C : GATE_C

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${gate ? `Constraint: ${gate.label}. ` : ''}${slot ? `Slot: ${slot.label}. ` : ''}${
        row.length ? `Checked: ${row.map((r) => r.label).join(', ')}. ` : ''
      }${result ? `Result: ${result.label}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad {...corner(SLOT_C, SLOT)} w={SLOT.w} d={SLOT.d} tone="neutral" active={!!slot && !empty} />
      {ROW_C.map((c, i) => (
        <IsoPad key={`spot-${i}`} {...corner(c, ITEM)} w={ITEM.w} d={ITEM.d} tone="neutral" />
      ))}

      {/* Links first, so the blocks cover their ends. */}
      <AnimatePresence>
        {gate && slot && <IsoLink key="gate" from={at(GATE_C)} to={at(SLOT_C)} color={lineColor(gate.state)} active={gate.state === 'focus'} />}
        {slot && result && (
          <IsoLink
            key="out"
            from={at(SLOT_C)}
            to={at(RESULT_C)}
            color={result.state === 'error' ? shades.webapi.top : slot.state === 'ok' ? shades.micro.left : shades.neutral.edge}
            dashed={slot.state !== 'ok'}
            active={slot.state === 'ok'}
          />
        )}
        {!slot && gate && result && <IsoLink key="out-gate" from={at(GATE_C)} to={at(RESULT_C)} color={shades.macro.left} />}
        {row.map((r, i) => (
          <IsoLink key={`feed-${r.id}`} from={at(ROW_C[i])} to={at(hub)} color={lineColor(r.state)} active={r.state === 'focus'} />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {gate && (
          <IsoBlock
            key="gate"
            at={corner(GATE_C, GATE)}
            {...GATE}
            tone={toneOf[gate.state]}
            label={gate.label}
            labelOn="top"
            active={gate.state === 'focus'}
          />
        )}
        {result && (
          <IsoBlock
            key="result"
            at={corner(RESULT_C, RESULT)}
            {...RESULT}
            tone={toneOf[result.state]}
            label={result.label}
            labelOn="top"
            active={result.state === 'error'}
          />
        )}
        {slot && (
          <IsoBlock
            key="slot"
            at={corner(SLOT_C, empty ? EMPTY : SLOT)}
            {...(empty ? EMPTY : SLOT)}
            tone={toneOf[slot.state]}
            label={slot.label}
            labelOn={empty ? 'top' : 'front'}
            active={slot.state === 'focus'}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {row.map((r, i) => (
          <IsoBlock
            key={`row-${r.id}`}
            at={corner(ROW_C[i], ITEM)}
            {...ITEM}
            tone={toneOf[r.state]}
            label={r.label}
            active={r.state === 'focus' || r.state === 'error'}
            enterFrom={{ x: 1, y: 1, z: 1 }}
            exitTo={{ x: -1, y: -1, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
