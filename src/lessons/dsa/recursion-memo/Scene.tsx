import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { CallId, CallState, Step } from './steps'

/*
 * Floor plan (world units), 13 × 10.
 *
 * The call tree uses the React course's layout: a node at screen offset u (left/right) and level v sits at
 * x = (v + u) / 2 + 1.0, y = (v − u) / 2 + 0.8, so siblings share a screen height and deeper calls sit lower.
 *   levels v = 0, 3.2, 6.4, 9.6; u from −6.4 to 4.8    x 0.1..7.5, y 0.3..9.3
 *   memo shelf     x 7.8..12.6, y 0.3..1.9   one slot per stored n, filled in the order memo.set ran
 *   counter        x 7.6..12.6, y 4.0..5.0   calls so far
 * Both sit to the right of the tree (x − y above 6), where the tree never reaches.
 */
const COLS = 13
const ROWS = 10
const NODE = { w: 1.8, d: 1.0, h: 0.7 }
const LEVEL = 3.2

const SPOT: Record<CallId, { u: number; level: number }> = {
  r: { u: 0, level: 0 },
  a: { u: -3.2, level: 1 },
  b: { u: 3.2, level: 1 },
  aa: { u: -4.8, level: 2 },
  ab: { u: -1.6, level: 2 },
  ba: { u: 1.6, level: 2 },
  bb: { u: 4.8, level: 2 },
  aaa: { u: -6.4, level: 3 },
  aab: { u: -3.2, level: 3 },
}
const ORDER: CallId[] = ['r', 'a', 'b', 'aa', 'ab', 'ba', 'bb', 'aaa', 'aab']
const PARENT: Partial<Record<CallId, CallId>> = { a: 'r', b: 'r', aa: 'a', ab: 'a', ba: 'b', bb: 'b', aaa: 'aa', aab: 'aa' }

const centre = (id: CallId) => {
  const { u, level } = SPOT[id]
  const v = level * LEVEL
  return { x: (v + u) / 2 + 1.0, y: (v - u) / 2 + 0.8 }
}

const TONE: Record<CallState, ShadeName> = {
  call: 'stack',
  wait: 'macro',
  done: 'micro',
  repeat: 'webapi',
  hit: 'micro',
}

const SLOT = (i: number) => ({ x: 7.95 + i * 1.55, y: 0.6 })

export function Scene({ step }: { step: Step }) {
  const { fn, calls, memo, memoRead, counter } = step
  const present = ORDER.filter((id) => calls[id])
  // Paint back to front: lower x + y first.
  const painted = [...present].sort((p, q) => {
    const a = centre(p)
    const b = centre(q)
    return a.x + a.y - (b.x + b.y)
  })
  const hit = present.find((id) => calls[id]?.state === 'hit')
  const readAt = memoRead ? memo.indexOf(memoRead) : -1

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Call tree of ${fn}(4): ${present.map((id) => `${calls[id]?.label} ${calls[id]?.state}`).join(', ')}. Memo: ${
        memo.join(', ') || 'empty'
      }. ${counter}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={7.8} y={0.3} w={4.8} d={1.6} tone="neutral" label={fn === 'fast' ? 'memo (Map)' : 'no memo'} active={memo.length > 0} />

      <AnimatePresence>
        {present
          .filter((id) => PARENT[id])
          .map((id) => {
            const p = PARENT[id] as CallId
            const state = calls[id]?.state
            return (
              <IsoLink
                key={`${fn}-edge-${id}`}
                from={{ ...centre(p), z: 0 }}
                to={{ ...centre(id), z: 0 }}
                color={state === 'repeat' ? shades.webapi.left : state === 'call' ? shades.stack.top : shades.neutral.edge}
                active={state === 'call'}
              />
            )
          })}
      </AnimatePresence>

      <AnimatePresence>
        {memo.map((m, i) => (
          <IsoBlock
            key={`memo-${m}`}
            at={{ ...SLOT(i), z: 0 }}
            w={1.35}
            d={1.0}
            h={0.45}
            tone={m === memoRead ? 'micro' : 'macro'}
            label={m}
            active={m === memoRead}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {painted.map((id) => {
          const call = calls[id]
          if (!call) return null
          const at = centre(id)
          return (
            <IsoBlock
              key={`${fn}-${id}`}
              at={{ x: at.x - NODE.w / 2, y: at.y - NODE.d / 2, z: 0 }}
              w={NODE.w}
              d={NODE.d}
              h={NODE.h}
              tone={TONE[call.state]}
              label={call.label}
              active={call.state === 'call' || call.state === 'hit'}
            />
          )
        })}
      </AnimatePresence>

      <IsoBlock key="counter" at={{ x: 7.6, y: 4.0, z: 0 }} w={5} d={1} h={0.35} tone="neutral" label={counter} />

      <AnimatePresence>
        {hit && readAt >= 0 && (
          <IsoArrow
            key={`read-${hit}`}
            from={{ x: SLOT(readAt).x + 0.6, y: SLOT(readAt).y + 1.0, z: 0.5 }}
            to={{ x: centre(hit).x + NODE.w / 2 + 0.05, y: centre(hit).y, z: NODE.h / 2 }}
            color={shades.micro.left}
            arc={1.4}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
