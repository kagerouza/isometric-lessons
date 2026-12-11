import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step, Tone, Update } from './steps'

/*
 * Floor plan (world units). Back row: the App fiber, the handler's snapshot, the DOM button.
 * Below App, one block per useState slot, and to its right that slot's update queue, read
 * left to right (oldest first). Applied updates fly back into their slot.
 *
 *   App          x 0.5–3.5   y 0.5–1.9     snapshot  x 3.9–6.9  y 0.6–1.8   DOM  x 7.3–10.3
 *   slot a       x 0.5–3.0   y 3.0–4.2     queue a   x 3.6 + 2.4·i, w 2.2   (pad y 2.8–4.4)
 *   slot b       x 0.5–3.0   y 5.6–6.8     queue b   same columns           (pad y 5.4–7.0)
 */
const COLS = 11
const ROWS = 8
const APP = { x: 0.5, y: 0.5, w: 3, d: 1.4, h: 0.7 }
const SNAP = { x: 3.9, y: 0.6, w: 3, d: 1.2, h: 0.25 }
const DOM = { x: 7.3, y: 0.6, w: 3, d: 1.2, h: 0.25 }
const SLOT = { w: 2.5, d: 1.2, h: 0.6 }
const ITEM = { w: 2.2, d: 1.2, h: 0.25 }
const ROW_Y = { a: 3.0, b: 5.6 } as const
const QUEUE_X = 3.6
const QUEUE_STEP = 2.4

type Hook = keyof typeof ROW_Y

const toneOf: Record<Tone, ShadeName> = {
  idle: 'neutral',
  render: 'stack',
  done: 'macro',
  queued: 'webapi',
  applied: 'micro',
}

const centreOf = (b: { x: number; y: number; w: number; d: number }) => ({ x: b.x + b.w / 2, y: b.y + b.d / 2, z: 0 })
const slotBox = (h: Hook) => ({ x: 0.5, y: ROW_Y[h], ...SLOT })

export function Scene({ step }: { step: Step }) {
  const { app, slots, queues, snapshot, dom } = step
  const hooks: Hook[] = slots ? ['a', 'b'] : []
  const describe = (q: Update[]) => q.map((u) => u.label).join(', ') || 'empty'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`App: ${app ?? 'not mounted'}. ${
        slots ? `a = ${slots.a}, queue: ${describe(queues.a)}. b = ${slots.b}, queue: ${describe(queues.b)}.` : ''
      } ${snapshot ? `Handler ${snapshot}.` : ''} ${dom ? `DOM ${dom.text}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {hooks.map((h) => (
        <IsoPad
          key={`pad-${h}`}
          x={QUEUE_X - 0.2}
          y={ROW_Y[h] - 0.2}
          w={QUEUE_STEP * 3 + 0.2}
          d={ITEM.d + 0.4}
          tone={queues[h].length ? 'webapi' : 'neutral'}
          label={`${h} queue`}
          active={queues[h].length > 0}
        />
      ))}

      <AnimatePresence>
        {hooks.map((h) => (
          <IsoLink key={`edge-${h}`} from={centreOf(APP)} to={centreOf(slotBox(h))} color={shades.neutral.edge} />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {app && (
          <IsoBlock
            key="app"
            at={{ x: APP.x, y: APP.y, z: 0 }}
            w={APP.w}
            d={APP.d}
            h={APP.h}
            tone={toneOf[app]}
            label="App"
            active={app === 'render' || app === 'queued'}
            enterFrom={{ x: 0, y: 0, z: 2 }}
          />
        )}
        {snapshot && (
          <IsoBlock
            key="snapshot"
            at={{ x: SNAP.x, y: SNAP.y, z: 0 }}
            w={SNAP.w}
            d={SNAP.d}
            h={SNAP.h}
            tone="stack"
            label={snapshot.replace('snapshot ', 'seen: ')}
            labelOn="top"
            active
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
        {dom && (
          <IsoBlock
            key="dom"
            at={{ x: DOM.x, y: DOM.y, z: 0 }}
            w={DOM.w}
            d={DOM.d}
            h={DOM.h}
            tone={dom.flash ? 'stack' : 'neutral'}
            label={dom.text}
            labelOn="top"
            active={dom.flash}
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {slots &&
          hooks.map((h) => (
            <IsoBlock
              key={`slot-${h}`}
              at={{ x: 0.5, y: ROW_Y[h], z: 0 }}
              {...SLOT}
              tone={slots.focus === h ? 'stack' : 'neutral'}
              label={`${h} = ${slots[h]}`}
              active={slots.focus === h}
              enterFrom={{ x: 0, y: -2, z: 1.5 }}
            />
          ))}
      </AnimatePresence>

      <AnimatePresence>
        {hooks.flatMap((h) =>
          queues[h].map((u, i) => (
            <IsoBlock
              key={`q-${u.id}`}
              at={{ x: QUEUE_X + QUEUE_STEP * i, y: ROW_Y[h], z: 0 }}
              {...ITEM}
              tone={toneOf[u.tone]}
              label={u.label}
              labelOn="top"
              enterFrom={{ x: 0, y: -3, z: 2 }}
              exitTo={{ x: -QUEUE_STEP * (i + 1), y: 0, z: 0.5 }}
            />
          )),
        )}
      </AnimatePresence>
    </svg>
  )
}
