import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { PartState, Step } from './steps'

/*
 * Floor plan (world units). Inference reads from the front and decides at the back.
 * The back row (anti-diagonal, level on screen) holds the slot being decided and the type
 * that comes out; the front row holds the candidates feeding the slot.
 *
 *   slot        centre (2.6, 4.4), w 3.4
 *   result      centre (6.2, 0.8), w 5
 *   candidates  first (4.2, 6.8) · second (6.8, 4.2), w 2.6; a single candidate sits first
 */
const COLS = 9
const ROWS = 8
const SLOT = { w: 3.4, d: 1.4, h: 0.7 }
const EMPTY = { w: 3.4, d: 1.4, h: 0.2 }
const RESULT = { w: 5, d: 1.2, h: 0.3 }
const CAND = { w: 2.6, d: 1.4, h: 0.6 }

const SLOT_C = { x: 2.6, y: 4.4 }
const RESULT_C = { x: 6.2, y: 0.8 }
const CAND_C = [
  { x: 4.2, y: 6.8 },
  { x: 6.8, y: 4.2 },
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

export function Scene({ step }: { step: Step }) {
  const { cands, slot, result } = step
  const empty = slot.state === 'idle'
  const decided = slot.state === 'ok'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Candidates: ${cands.map((c) => c.label).join(', ') || 'none'}. Deciding ${slot.label}. Result: ${result.label}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad {...corner(SLOT_C, SLOT)} w={SLOT.w} d={SLOT.d} tone="neutral" active={!empty} />
      {CAND_C.map((c, i) => (
        <IsoPad key={`spot-${i}`} {...corner(c, CAND)} w={CAND.w} d={CAND.d} tone="neutral" />
      ))}

      {/* Links first, so the blocks cover their ends. */}
      <AnimatePresence>
        {cands.map((c, i) => (
          <IsoLink
            key={`feed-${c.id}`}
            from={at(CAND_C[i])}
            to={at(SLOT_C)}
            color={c.state === 'error' ? shades.webapi.top : c.state === 'focus' ? shades.stack.top : shades.macro.left}
            active={c.state === 'focus'}
          />
        ))}
        <IsoLink
          key="out"
          from={at(SLOT_C)}
          to={at(RESULT_C)}
          color={decided ? shades.micro.left : shades.neutral.edge}
          dashed={!decided}
          active={decided}
        />
      </AnimatePresence>

      <IsoBlock
        at={corner(SLOT_C, empty ? EMPTY : SLOT)}
        {...(empty ? EMPTY : SLOT)}
        tone={toneOf[slot.state]}
        label={slot.label}
        labelOn={empty ? 'top' : 'front'}
        active={slot.state === 'focus'}
      />
      <IsoBlock
        at={corner(RESULT_C, RESULT)}
        {...RESULT}
        tone={toneOf[result.state]}
        label={result.label}
        labelOn="top"
        active={result.state === 'error'}
      />

      <AnimatePresence>
        {cands.map((c, i) => (
          <IsoBlock
            key={`cand-${c.id}`}
            at={corner(CAND_C[i], CAND)}
            {...CAND}
            tone={toneOf[c.state]}
            label={c.label}
            active={c.state === 'focus' || c.state === 'error'}
            enterFrom={{ x: 1, y: 1, z: 1 }}
            exitTo={{ x: -1, y: -1, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
