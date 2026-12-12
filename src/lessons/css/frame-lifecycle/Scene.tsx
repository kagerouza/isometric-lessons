import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { Callback, QueueId, StageId, Step } from './steps'

/*
 * Floor plan (world units), 12 × 8.
 *
 *   frame (back row)     y 0.3..1.6   five stage pads in frame order, w 2.1, gap 0.25:
 *                                     rAF x 0.3 · style x 2.65 · layout x 5.0 · paint x 7.35 · composite x 9.7
 *                                     a lit stage is a plate on its pad (inset 0.1, w 1.9), label ≤ 8 chars
 *   queues (middle)      y 2.4..4.4   tasks x 0.3..3.9 · microtasks x 4.2..7.8 · rAF list x 8.1..11.8
 *                                     callbacks are plates w 3.2, rows y 2.6 / 3.5 (labels ≤ 14 chars)
 *   running (front)      x 0.3..5.7,  y 5.6..7.4   the callback on the stack (amber)
 *   page (front)         x 6.1..11.8, y 5.6..7.4   the box; width 100 px → 1.6 units, 200 px → 3.2
 *
 * Everything is thin (h ≤ 0.3), so the back rows never hide the labels in front.
 */
const COLS = 12
const ROWS = 8

const STAGES: { id: StageId; x: number; name: string }[] = [
  { id: 'raf', x: 0.3, name: 'rAF' },
  { id: 'style', x: 2.65, name: 'style' },
  { id: 'layout', x: 5.0, name: 'layout' },
  { id: 'paint', x: 7.35, name: 'paint' },
  { id: 'composite', x: 9.7, name: 'composite' },
]
const QUEUES: { id: QueueId; x: number; w: number; name: string }[] = [
  { id: 'tasks', x: 0.3, w: 3.6, name: 'tasks' },
  { id: 'micro', x: 4.2, w: 3.6, name: 'microtasks' },
  { id: 'raf', x: 8.1, w: 3.7, name: 'rAF list' },
]
const queueTone = (c: Callback): ShadeName => (c.later ? 'neutral' : 'macro')

export function Scene({ step }: { step: Step }) {
  const { running, queues, stages, box } = step
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Running: ${running?.label ?? 'nothing'}. Tasks: ${queues.tasks.map((c) => c.label).join(', ') || 'empty'}. Microtasks: ${
        queues.micro.map((c) => c.label).join(', ') || 'empty'
      }. rAF list: ${queues.raf.map((c) => c.label).join(', ') || 'empty'}. Box ${box.px}px.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {STAGES.map((s) => (
        <IsoPad key={`pad-${s.id}`} x={s.x} y={0.3} w={2.1} d={1.3} tone="macro" label={s.name} active={stages[s.id].state !== 'idle'} />
      ))}
      <AnimatePresence>
        {STAGES.filter((s) => stages[s.id].state !== 'idle').map((s) => (
          <IsoBlock
            key={`stage-${s.id}`}
            at={{ x: s.x + 0.1, y: 0.45, z: 0 }}
            w={1.9}
            d={1}
            h={0.25}
            tone={stages[s.id].state === 'now' ? 'stack' : 'micro'}
            label={stages[s.id].label}
            labelOn="top"
            active={stages[s.id].state === 'now'}
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      {QUEUES.map((q) => (
        <IsoPad key={`q-${q.id}`} x={q.x} y={2.4} w={q.w} d={2} tone="macro" label={q.name} active={queues[q.id].length > 0} />
      ))}
      <AnimatePresence>
        {QUEUES.flatMap((q) =>
          queues[q.id].map((c, i) => (
            <IsoBlock
              key={`cb-${c.id}`}
              at={{ x: q.x + 0.2, y: 2.6 + i * 0.9, z: 0 }}
              w={3.2}
              d={0.75}
              h={0.25}
              tone={queueTone(c)}
              label={c.label}
              labelOn="top"
              enterFrom={{ x: 0, y: -1, z: 1.5 }}
              exitTo={{ x: -1, y: 3, z: 0.5 }}
            />
          )),
        )}
      </AnimatePresence>

      <IsoPad x={0.3} y={5.6} w={5.4} d={1.8} tone="stack" label="running" active={!!running} />
      <AnimatePresence>
        {running && (
          <IsoBlock
            key={`run-${running.id}`}
            at={{ x: 0.6, y: 6.0, z: 0 }}
            w={4.8}
            d={1}
            h={0.3}
            tone="stack"
            label={running.label}
            labelOn="top"
            active
            enterFrom={{ x: 0, y: -3, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>

      <IsoPad x={6.1} y={5.6} w={5.7} d={1.8} tone="neutral" label="page" />
      <IsoBlock
        key="page-box"
        at={{ x: 6.4, y: 6.0, z: 0 }}
        w={box.px * 0.016}
        d={1}
        h={0.18}
        tone={box.state === 'stale' ? 'stack' : box.state === 'laid' ? 'micro' : 'neutral'}
        label={`${box.px}px`}
        labelOn="top"
        active={box.state === 'stale'}
      />
    </svg>
  )
}
