import { AnimatePresence, motion } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { LogLine, Req, Step } from './steps'

/*
 * Floor plan (world units), 12 × 5. The two requests are lanes on the left; the log stream is on the right, one
 * column for the plain round and one for the structured round. Lines stack forward (+y) in the order written.
 *
 *   lane r1          x 0.3..4.7   y 0.3..2.1   store plate x 0.5, activity block x 2.4
 *   lane r2          x 0.3..4.7   y 2.9..4.7
 *   plain log        x 5.3..8.5   y 0.3..4.7   line k at y 0.5 + 0.95k
 *   structured log   x 8.7..11.9  y 0.3..4.7
 *
 * Log lines keep their ids, and enter from the left, where the requests are.
 */
const COLS = 12
const ROWS = 5
const LANE_Y: Record<Req, number> = { r1: 0.3, r2: 2.9 }
const LANE_NAME: Record<Req, string> = { r1: 'r1 · ann', r2: 'r2 · bo' }
const COL_X = { plain: 5.3, json: 8.7 }

const LINE_TONE: Record<LogLine['state'], ShadeName> = {
  new: 'stack',
  plain: 'neutral',
  tagged: 'micro',
  bad: 'webapi',
  pick: 'stack',
  dim: 'neutral',
}

export function Scene({ step }: { step: Step }) {
  const { lanes, lines, focus } = step
  const reqs: Req[] = ['r1', 'r2']
  const row = (ln: LogLine) => lines.filter((x) => x.col === ln.col).indexOf(ln)
  const bad = lines.find((ln) => ln.state === 'bad')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`${reqs
        .map((r) => `${r}: ${lanes[r].act?.label ?? 'idle'}${lanes[r].store ? `, store ${lanes[r].store}` : ''}`)
        .join('; ')}. Log: ${lines.map((ln) => ln.label).join(', ') || 'empty'}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {reqs.map((r) => (
        <IsoPad key={`lane-${r}`} x={0.3} y={LANE_Y[r]} w={4.4} d={1.8} tone="macro" label={LANE_NAME[r]} active={r === focus} />
      ))}
      <IsoPad x={COL_X.plain} y={0.3} w={3.2} d={4.4} tone="neutral" label="plain log" />
      <IsoPad x={COL_X.json} y={0.3} w={3.2} d={4.4} tone="micro" label="structured" />

      {reqs.map((r) => (
        <g key={`req-${r}`}>
          <AnimatePresence>
            {lanes[r].store && (
              <IsoBlock
                key={`${r}-store`}
                at={{ x: 0.5, y: LANE_Y[r] + 0.2, z: 0 }}
                w={1.7}
                d={1.4}
                h={0.15}
                tone="micro"
                label={lanes[r].store}
                labelOn="top"
                enterFrom={{ x: 0, y: 0, z: 1.2 }}
                exitTo={{ x: 0, y: 0, z: 1.2 }}
              />
            )}
          </AnimatePresence>
          <AnimatePresence mode="popLayout">
            {lanes[r].act && (
              <IsoBlock
                key={`${r}-act-${lanes[r].act.label}`}
                at={{ x: 2.4, y: LANE_Y[r] + 0.2, z: 0 }}
                w={2.1}
                d={1.4}
                h={0.5}
                tone={lanes[r].act.state === 'run' ? 'stack' : 'macro'}
                label={lanes[r].act.label}
                active={lanes[r].act.state === 'run'}
                enterFrom={{ x: 0, y: 0, z: 1 }}
                exitTo={{ x: 0, y: 0, z: 1 }}
              />
            )}
          </AnimatePresence>
        </g>
      ))}

      <AnimatePresence>
        {lines.map((ln) => (
          <motion.g key={ln.id} animate={{ opacity: ln.state === 'dim' ? 0.35 : 1 }}>
            <IsoBlock
              at={{ x: COL_X[ln.col] + 0.1, y: 0.5 + 0.95 * row(ln), z: 0 }}
              w={3.0}
              d={0.8}
              h={0.15}
              tone={LINE_TONE[ln.state]}
              label={ln.label}
              labelOn="top"
              active={ln.state === 'new' || ln.state === 'pick'}
              enterFrom={{ x: -4, y: 0, z: 0.6 }}
              exitTo={{ x: 0, y: 0, z: 1 }}
            />
          </motion.g>
        ))}
      </AnimatePresence>

      {/* After the lines, so the ring stays visible around the plate it marks. */}
      {bad && <IsoRing cx={COL_X.plain + 1.6} cy={0.9 + 0.95 * row(bad)} r={0.9} spinning={false} tone="alert" />}
    </svg>
  )
}
