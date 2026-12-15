import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step, Task } from './steps'

/*
 * Floor plan (world units), 10 × 10. Tasks are laid out like a tree: a task sits further forward (larger x + y)
 * than everything it needs, and tasks on one level spread along the anti-diagonal.
 *
 *   ready queue   x 0.3..6.5, y 0.2..1.4   front of the queue on the left
 *   types (4.0, 2.2)                         level 0 (needs nothing)
 *   lint  (1.6, 4.6)
 *   build (5.4, 4.0)   test (3.6, 5.8)       level 1
 *   deploy (6.0, 6.6)                        level 2
 *   order         x 0.3..9.6, y 8.3..9.5   tasks in the order they ran
 *
 * Node labels are `name count` (the in-degree left); "deploy 2" is 8 characters on a w=2.0 block.
 * Queue and order entries carry the run number in their ids, so the second call starts with fresh blocks.
 */
const COLS = 10
const ROWS = 10
const NODE = { w: 2.0, d: 1.0, h: 0.55 }
const SLOT = { w: 1.7, d: 0.85, h: 0.45 }

const CENTRE: Record<Task, { x: number; y: number }> = {
  types: { x: 4.0, y: 2.2 },
  lint: { x: 1.6, y: 4.6 },
  build: { x: 5.4, y: 4.0 },
  test: { x: 3.6, y: 5.8 },
  deploy: { x: 6.0, y: 6.6 },
}
const TASKS = Object.keys(CENTRE) as Task[]
/** [dependency, task that needs it] */
const EDGES: [Task, Task][] = [
  ['lint', 'test'],
  ['types', 'test'],
  ['types', 'build'],
  ['test', 'deploy'],
  ['build', 'deploy'],
]

export function Scene({ step }: { step: Step }) {
  const { run, need, ready, done, current, lowered, stuck, loop } = step
  const edges: [Task, Task][] = run === 2 ? [...EDGES, ['deploy', 'types']] : EDGES
  const onLoop = (a: Task, b: Task) => !!loop && loop.includes(a) && loop.includes(b)

  const tone = (t: Task): ShadeName => {
    if (t === current) return 'stack'
    if (done.includes(t)) return 'micro'
    if (stuck?.includes(t)) return loop && !loop.includes(t) ? 'neutral' : 'webapi'
    return 'macro'
  }
  const label = (t: Task) => (need === undefined || done.includes(t) ? t : `${t} ${need[t]}`)
  const nodes = [...TASKS].sort((a, b) => CENTRE[a].x + CENTRE[a].y - (CENTRE[b].x + CENTRE[b].y))

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Ready: ${ready.join(' ') || 'empty'}. Order: ${done.join(' ') || 'empty'}.${
        need ? ` Counts: ${TASKS.map((t) => `${t} ${need[t]}`).join(', ')}.` : ''
      }${loop ? ` Cycle: ${loop.join(' → ')}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.2} w={6.2} d={1.2} tone="macro" label="ready queue" active={ready.length > 0} />
      <IsoPad x={0.3} y={8.3} w={9.3} d={1.2} tone="micro" label="order" active={done.length > 0} />

      {loop?.map((t) => (
        <IsoRing key={`ring-${t}`} cx={CENTRE[t].x} cy={CENTRE[t].y} r={1.35} spinning={false} tone="alert" />
      ))}

      {edges.map(([a, b]) => {
        const hot = current === a && !!lowered?.includes(b)
        const color = onLoop(a, b) ? shades.webapi.left : hot ? shades.stack.top : shades.neutral.edge
        return (
          <IsoLink
            key={`edge-${a}-${b}`}
            from={{ ...CENTRE[a], z: 0 }}
            to={{ ...CENTRE[b], z: 0 }}
            color={color}
            dashed={a === 'deploy'}
            active={hot || onLoop(a, b)}
          />
        )
      })}

      {nodes.map((t) => (
        <IsoBlock
          key={`node-${t}`}
          at={{ x: CENTRE[t].x - NODE.w / 2, y: CENTRE[t].y - NODE.d / 2, z: 0 }}
          w={NODE.w}
          d={NODE.d}
          h={NODE.h}
          tone={tone(t)}
          label={label(t)}
          active={t === current || !!lowered?.includes(t)}
        />
      ))}

      <AnimatePresence>
        {ready.map((t, i) => (
          <IsoBlock
            key={`q${run}-${t}`}
            at={{ x: 0.5 + i * 1.9, y: 0.4, z: 0 }}
            w={SLOT.w}
            d={SLOT.d}
            h={SLOT.h}
            tone="macro"
            label={t}
            enterFrom={{ x: 0, y: 2, z: 1.5 }}
            exitTo={{ x: 0, y: 2, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {done.map((t, i) => (
          <IsoBlock
            key={`o${run}-${t}`}
            at={{ x: 0.5 + i * 1.85, y: 8.5, z: 0 }}
            w={SLOT.w}
            d={SLOT.d}
            h={SLOT.h}
            tone="micro"
            label={t}
            enterFrom={{ x: 0, y: -2, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
