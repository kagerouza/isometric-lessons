import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Plate, Step } from './steps'

/*
 * Floor plan (world units), 12 × 10. Three pads step (+3.8, −2.6) so they read nearly level on screen: the prompt under
 * test on the left, the case being graded in the middle, the eval report on the right.
 *
 *   prompt   x 0.3..3.9   y 5.2..10.0  one plate per rule, in the order the model reads them (up to 6)
 *   grading  x 4.1..7.7   y 2.6..6.8   the ticket, what the model said, the grade
 *   report   x 7.9..11.5  y 0.0..4.2   one plate per case, two columns of 4 (case 1 top left, 2 top right…)
 */
const COLS = 12
const ROWS = 10
const PROMPT = { x: 0.3, y: 5.2 }
const GRADE = { x: 4.1, y: 2.6 }
const REPORT = { x: 7.9, y: 0 }

const TONE: Record<Plate['state'], ShadeName> = {
  focus: 'stack',
  held: 'macro',
  ok: 'micro',
  cost: 'webapi',
  idle: 'neutral',
}
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }
const caseAt = (i: number) => ({ x: REPORT.x + 0.15 + (i % 2) * 1.7, y: REPORT.y + 0.3 + Math.floor(i / 2) * 0.95 })

export function Scene({ step }: { step: Step }) {
  const { version, prompt, grading, report, verdict, alert } = step
  const ringed = report.findIndex((c) => c.id === alert)
  const list = (ps: Plate[]) => ps.map((x) => x.label).join(', ') || 'none'
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Prompt ${version}: ${list(prompt)}. Grading: ${list(grading)}. Report (${verdict}): ${list(report)}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={PROMPT.x} y={PROMPT.y} w={3.6} d={4.8} tone="macro" label={`prompt ${version}`} active={prompt.some((p) => p.state === 'focus')} />
      <IsoPad x={GRADE.x} y={GRADE.y} w={3.6} d={4.2} tone="stack" label="model + grader" active={grading.length > 0} />
      <IsoPad x={REPORT.x} y={REPORT.y} w={3.6} d={4.2} tone="micro" label={verdict} active={report.some((c) => c.state !== 'idle')} />

      {/* Back to front: the report, the case being graded, then the prompt. The ring goes before the plates. */}
      {ringed >= 0 && (
        <IsoRing cx={caseAt(ringed).x + 0.78} cy={caseAt(ringed).y + 0.3} r={0.95} spinning={false} tone="alert" />
      )}
      <AnimatePresence mode="popLayout">
        {report.map((c, i) => (
          <IsoBlock
            key={c.id}
            at={{ ...caseAt(i), z: 0 }}
            w={1.55}
            d={0.6}
            h={c.state === 'cost' ? 0.3 : 0.2}
            tone={TONE[c.state]}
            label={c.label}
            labelOn="top"
            active={c.state === 'focus'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {grading.map((p, i) => (
          <IsoBlock
            key={p.id}
            at={{ x: GRADE.x + 0.2, y: GRADE.y + 0.4 + i * 1.1, z: 0 }}
            w={3.2}
            d={0.75}
            h={p.state === 'cost' ? 0.3 : 0.2}
            tone={TONE[p.state]}
            label={p.label}
            labelOn="top"
            active={p.state === 'focus'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {prompt.map((p, i) => (
          <IsoBlock
            key={p.id}
            at={{ x: PROMPT.x + 0.2, y: PROMPT.y + 0.25 + i * 0.75, z: 0 }}
            w={3.2}
            d={0.6}
            h={p.state === 'cost' ? 0.3 : 0.2}
            tone={TONE[p.state]}
            label={p.label}
            labelOn="top"
            active={p.state === 'focus'}
            enterFrom={{ x: 0, y: -1, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
