import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Key, Step, Tone } from './steps'

/*
 * Floor plan (world units). A mapped type is a loop over keys. User's keys sit in a row on the
 * anti-diagonal at the back (level on screen); the rule doing the work is a plate in the middle; the
 * keys it produces land in a row at the front, each straight in front of the key it came from.
 *
 *   at(t, f) = centre (OX + t + f, OY - t + f): t along the anti-diagonal, f toward the viewer
 *   columns      t = -3.3 (id) / 0 (name) / 3.3 (email)
 *   source row   f = -2.2   (blocks 3.2 × 1.2, h 0.6)
 *   rule plate   f = 0      (5.6 × 1.2)
 *   result row   f = +2.2   (blocks 3.2 × 1.2; a key dropped to never is a thin plate)
 *   floor        14.6 × 12.6
 */
const COLS = 14.6
const ROWS = 12.6
const OX = 7.3
const OY = 6.3
const BLOCK = { w: 3.2, d: 1.2, h: 0.6 }
const DROP_H = 0.2
const RULE = { w: 5.6, d: 1.2, h: 0.3 }
const F_SRC = -2.2
const F_OUT = 2.2

const KEYS: Key[] = ['id', 'name', 'email']
const KEY_T: Record<Key, number> = { id: -3.3, name: 0, email: 3.3 }
const SRC_LABEL: Record<Key, string> = { id: 'readonly id', name: 'name', email: 'email?' }

const toneOf: Record<Tone, ShadeName> = { idle: 'neutral', type: 'macro', focus: 'stack', ok: 'micro', drop: 'webapi' }

const at = (t: number, f: number) => ({ x: OX + t + f, y: OY - t + f })
const corner = (c: { x: number; y: number }, s: { w: number; d: number }) => ({ x: c.x - s.w / 2, y: c.y - s.d / 2, z: 0 })

export function Scene({ step }: { step: Step }) {
  const { src, result } = step
  const rule = at(0, 0)
  const lit = (key: Key) => src[key] === 'focus' || result[key]?.tone === 'focus'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Rule ${step.rule}. Result keys: ${
        KEYS.flatMap((key) => (result[key] && result[key].tone !== 'drop' ? [result[key].label] : [])).join(', ') || 'none yet'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {KEYS.flatMap((key) =>
        [F_SRC, F_OUT].map((f) => <IsoPad key={`slot-${key}-${f}`} {...corner(at(KEY_T[key], f), BLOCK)} w={BLOCK.w} d={BLOCK.d} tone="neutral" />),
      )}

      {/* Each key runs through the rule: source → rule → result. */}
      {KEYS.map((key) => (
        <IsoLink
          key={`in-${key}`}
          from={{ ...at(KEY_T[key], F_SRC), z: 0 }}
          to={{ ...rule, z: 0 }}
          color={lit(key) ? shades.stack.top : shades.neutral.edge}
          active={lit(key)}
        />
      ))}
      <AnimatePresence>
        {KEYS.filter((key) => result[key]).map((key) => (
          <IsoLink
            key={`out-${key}`}
            from={{ ...rule, z: 0 }}
            to={{ ...at(KEY_T[key], F_OUT), z: 0 }}
            color={result[key]?.tone === 'drop' ? shades.webapi.left : lit(key) ? shades.stack.top : shades.micro.left}
            dashed={result[key]?.tone === 'drop'}
          />
        ))}
      </AnimatePresence>

      {KEYS.map((key) => (
        <IsoBlock
          key={`src-${key}`}
          at={corner(at(KEY_T[key], F_SRC), BLOCK)}
          {...BLOCK}
          tone={toneOf[src[key]]}
          label={SRC_LABEL[key]}
          active={src[key] === 'focus'}
        />
      ))}

      <IsoBlock at={corner(rule, RULE)} {...RULE} tone={step.ruleActive ? 'stack' : 'neutral'} label={step.rule} labelOn="top" active={step.ruleActive} />

      <AnimatePresence>
        {KEYS.map((key) => {
          const r = result[key]
          if (!r) return null
          const drop = r.tone === 'drop'
          return (
            <IsoBlock
              key={`out-${key}`}
              at={corner(at(KEY_T[key], F_OUT), BLOCK)}
              w={BLOCK.w}
              d={BLOCK.d}
              h={drop ? DROP_H : BLOCK.h}
              tone={toneOf[r.tone]}
              label={r.label}
              labelOn={drop ? 'top' : 'front'}
              active={r.tone === 'focus'}
              enterFrom={{ x: -1.2, y: -1.2, z: 1 }}
              exitTo={{ x: 0, y: 0, z: -1 }}
            />
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
