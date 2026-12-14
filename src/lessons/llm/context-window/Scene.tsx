import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 11. Three pads step (+3.8, −2.6) so they read nearly level on screen: the history your
 * code keeps on the left, what this call sends (the context window) in the middle, the reply and the bill on the right.
 *
 *   history  x 0.3..3.5   y 5.4..10.4  one thin plate per message, oldest at the back (7 at most)
 *   window   x 4.1..7.7   y 2.8..7.8   the system prompt first, then the messages sent this call (6 at most)
 *   reply    x 8.1..11.7  y 0.2..3.2   the reply, the words sent, the bill
 */
const COLS = 12
const ROWS = 11
const HIST = { x: 0.3, y: 5.4 }
const WIN = { x: 4.1, y: 2.8 }
const OUT = { x: 8.1, y: 0.2 }
const LIMIT = 24

const TONE: Record<Plate['state'], ShadeName> = {
  focus: 'stack',
  held: 'macro',
  ok: 'micro',
  cost: 'webapi',
  idle: 'neutral',
}
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }

export function Scene({ step }: { step: Step }) {
  const { history, window, used, reply } = step
  const dropped = history.some((h) => h.state === 'cost')
  const wrong = reply.some((r) => r.id === 'r-reply' && r.state === 'cost')
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`History: ${history.map((h) => `${h.label} (${h.state})`).join(', ') || 'empty'}. Sent this call, ${used} of ${LIMIT}: ${
        window.map((w) => w.label).join(', ') || 'nothing yet'
      }. Reply: ${reply.map((r) => r.label).join(', ') || 'none yet'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={HIST.x} y={HIST.y} w={3.2} d={5} tone="macro" label="history" active={history.some((h) => h.state === 'focus')} />
      <IsoPad x={WIN.x} y={WIN.y} w={3.6} d={5} tone="stack" label={`window ${used}/${LIMIT}`} active={window.length > 0} />
      <IsoPad x={OUT.x} y={OUT.y} w={3.6} d={3} tone="micro" label="reply" active={reply.length > 0} />

      {/* Rings first: the dropped turn on the left, an answer without the fact on the right. */}
      {wrong && <IsoRing cx={OUT.x + 1.8} cy={OUT.y + 0.6} r={1.2} spinning={false} tone="alert" />}
      {dropped && <IsoRing cx={HIST.x + 1.6} cy={HIST.y + 0.9} r={1.2} spinning={false} tone="alert" />}

      {/* Back to front: the reply, the window, then the history. */}
      <AnimatePresence mode="popLayout">
        {reply.map((r, i) => (
          <IsoBlock
            key={r.id}
            at={{ x: OUT.x + 0.2, y: OUT.y + 0.3 + i * 0.85, z: 0 }}
            w={3.2}
            d={0.6}
            h={0.2}
            tone={TONE[r.state]}
            label={r.label}
            labelOn="top"
            active={r.state === 'focus'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {window.map((w, i) => (
          <IsoBlock
            key={w.id}
            at={{ x: WIN.x + 0.2, y: WIN.y + 0.3 + i * 0.65, z: 0 }}
            w={3.2}
            d={0.5}
            h={w.state === 'ok' ? 0.3 : 0.2}
            tone={TONE[w.state]}
            label={w.label}
            labelOn="top"
            active={w.state === 'focus'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {history.map((h, i) => (
          <IsoBlock
            key={h.id}
            at={{ x: HIST.x + 0.2, y: HIST.y + 0.3 + i * 0.65, z: 0 }}
            w={2.8}
            d={0.5}
            h={0.2}
            tone={TONE[h.state]}
            label={h.label}
            labelOn="top"
            active={h.state === 'focus'}
            enterFrom={{ x: 0, y: 1, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
