import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 10 × 7.
 *
 *   unused         x 0.3..6.0,  y 0.3..1.7   numbers not on the path, each always in its own spot (1 at the left)
 *   path           x 0.3 + i × 1.45 (w 1.25), y 2.9..4.3   one pad per slot 0..3
 *   found          x 6.6..9.7,  y 0.3..4.3   solutions printed so far
 *   counters       x 0.3..6.0,  y 5.3..6.2   tries and dead ends
 *
 * Each number keeps the id `num-<n>`, so choose flies it from the back row into its slot and undo flies it back.
 * A dead end is a still alert ring on the slot nothing could fill. Rejected numbers stay put, dimmed to slate.
 */
const COLS = 10
const ROWS = 7
const SLOT_X = (i: number) => 0.3 + i * 1.45
const SLOT_Y = 2.9
const NUM = { w: 1.05, d: 0.9, h: 0.6 }

export function Scene({ step }: { step: Step }) {
  const { path, rejected = [], dead, found, solutions, tries, deadEnds } = step
  const last = path[path.length - 1]

  const pathTone = (n: number): ShadeName => {
    if (found) return 'micro'
    if (n === last) return dead ? 'webapi' : 'stack'
    return 'macro'
  }
  const blocks = [1, 2, 3, 4].map((n) => {
    const slot = path.indexOf(n)
    return slot >= 0
      ? { n, x: SLOT_X(slot) + 0.1, y: SLOT_Y + 0.25, tone: pathTone(n), active: n === last }
      : {
          n,
          x: 0.5 + (n - 1) * 1.4,
          y: 0.55,
          tone: (rejected.includes(n) ? 'neutral' : 'macro') as ShadeName,
          active: rejected.includes(n),
        }
  })
  // Back row first, then the path: lower x + y paints first.
  blocks.sort((a, b) => a.x + a.y - (b.x + b.y))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Path: ${path.length ? path.join(', ') : 'empty'}.${dead ? ' Dead end.' : ''}${
        found ? ' Solution found.' : ''
      } Solutions: ${solutions.length ? solutions.join(', ') : 'none yet'}. ${tries} tries, ${deadEnds} dead ends.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={5.7} d={1.4} tone="neutral" label="unused" active={rejected.length > 0} />
      <IsoPad x={6.6} y={0.3} w={3.1} d={4} tone="micro" label="found" active={!!found} />

      {[0, 1, 2, 3].map((i) => (
        <IsoPad
          key={`slot-${i}`}
          x={SLOT_X(i)}
          y={SLOT_Y}
          w={1.25}
          d={1.4}
          tone={dead && i === path.length ? 'webapi' : 'macro'}
          label={String(i)}
          active={i === path.length - 1}
        />
      ))}

      {dead && path.length < 4 && (
        <IsoRing cx={SLOT_X(path.length) + 0.625} cy={SLOT_Y + 0.7} r={0.5} spinning tone="alert" />
      )}

      <AnimatePresence>
        {solutions.map((s, k) => (
          <IsoBlock
            key={`found-${s}`}
            at={{ x: 6.85, y: 0.65 + k * 1.4, z: 0 }}
            w={2.6}
            d={1}
            h={0.35}
            tone="micro"
            label={s}
            enterFrom={{ x: -3, y: 2.5, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {blocks.map((b) => (
          <IsoBlock
            key={`num-${b.n}`}
            at={{ x: b.x, y: b.y, z: 0 }}
            w={NUM.w}
            d={NUM.d}
            h={NUM.h}
            tone={b.tone}
            label={String(b.n)}
            active={b.active}
          />
        ))}
      </AnimatePresence>

      <IsoBlock
        key="counters"
        at={{ x: 0.3, y: 5.3, z: 0 }}
        w={5.7}
        d={0.9}
        h={0.35}
        tone="neutral"
        label={`tries: ${tries} · dead ends: ${deadEnds}`}
      />
    </svg>
  )
}
