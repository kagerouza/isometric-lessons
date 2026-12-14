import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: your code (the
 * request, the retry policy, the fake clock) on the left, the attempts against the API in the middle, the answer's
 * tokens and its stop_reason on the right.
 *
 *   code    x 0.3..3.9   y 5.4..8.6   request · policy · clock
 *   api     x 4.1..7.7   y 2.8..7.2   up to five attempts, oldest at the back
 *   answer  x 7.9..11.5  y 0.2..4.6   up to four word tokens and the stop_reason
 */
const COLS = 12
const ROWS = 9
const CODE = { x: 0.3, y: 5.4 }
const API = { x: 4.1, y: 2.8 }
const ANSWER = { x: 7.9, y: 0.2 }

const TONE: Record<Plate['state'], ShadeName> = {
  focus: 'stack',
  held: 'macro',
  ok: 'micro',
  cost: 'webapi',
  idle: 'neutral',
}
const lift = { x: 0, y: 0, z: 1 }

function Plates({ items, at, gap, d, enterFrom }: {
  items: Plate[]
  at: { x: number; y: number }
  gap: number
  d: number
  enterFrom: { x: number; y: number; z: number }
}) {
  return (
    <AnimatePresence mode="popLayout">
      {items.map((t, i) => (
        <IsoBlock
          key={t.id}
          at={{ x: at.x + 0.2, y: at.y + 0.3 + i * gap, z: 0 }}
          w={3.2}
          d={d}
          h={t.state === 'cost' ? 0.3 : 0.2}
          tone={TONE[t.state]}
          label={t.label}
          labelOn="top"
          active={t.state === 'focus'}
          enterFrom={enterFrom}
          exitTo={lift}
        />
      ))}
    </AnimatePresence>
  )
}

export function Scene({ step }: { step: Step }) {
  const { code, api, answer, alert } = step
  const names = (ps: Plate[]) => ps.map((p) => p.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Your code: ${names(code)}. Attempts: ${names(api)}. Answer: ${names(answer)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={CODE.x} y={CODE.y} w={3.6} d={3.2} tone="macro" label="your code" active={code.some((c) => c.state === 'focus')} />
      <IsoPad x={API.x} y={API.y} w={3.6} d={4.4} tone="stack" label="API attempts" active={api.some((a) => a.state === 'focus')} />
      <IsoPad x={ANSWER.x} y={ANSWER.y} w={3.6} d={4.4} tone="micro" label="answer" active={answer.some((a) => a.state === 'focus')} />

      {/* Rings before plates, then back to front: the answer, the attempts, your code. */}
      {alert === 'answer' && <IsoRing cx={ANSWER.x + 1.8} cy={ANSWER.y + 2.2} r={2.3} spinning={false} tone="alert" />}
      {alert === 'api' && <IsoRing cx={API.x + 1.8} cy={API.y + 2.2} r={2.3} spinning={false} tone="alert" />}
      <Plates items={answer} at={ANSWER} gap={0.8} d={0.65} enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }} />
      <Plates items={api} at={API} gap={0.8} d={0.65} enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }} />
      <Plates items={code} at={CODE} gap={0.95} d={0.75} enterFrom={{ x: 0, y: 1, z: 0.6 }} />
    </svg>
  )
}
