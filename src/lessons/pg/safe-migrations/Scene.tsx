import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Lock, Session, Step, Who } from './steps'

/*
 * Floor plan (world units), 8 × 9.
 *
 *   sessions     x 0.3..3.5   old y 0.3..2.5 · mig y 3.1..5.3 · app y 5.9..8.1   transaction plate on each
 *   table users  x 4.3..7.5   y 0.3..3.4   its columns at the back, granted locks in front of them
 *   lock queue   x 4.3..7.5   y 4.2..8.4   waiting lock requests, first in line at the back (next to the table)
 *
 * A lock keeps its id (`<who>-<mode>`) as it moves from the queue to the table, so it slides forward-to-back.
 */
const COLS = 8
const ROWS = 9
const SESSION_Y: Record<Who, number> = { old: 0.3, mig: 3.1, app: 5.9 }

const TX: Record<Session['tx'], { tone: ShadeName; label: string }> = {
  idle: { tone: 'neutral', label: 'idle' },
  open: { tone: 'macro', label: 'transaction' },
  waiting: { tone: 'webapi', label: 'waiting: Lock' },
  done: { tone: 'micro', label: 'done' },
  failed: { tone: 'webapi', label: 'lock timeout' },
}
const lockLabel = (l: Lock) => `${l.who} · ${l.mode === 'share' ? 'SHARE' : 'EXCL'}`
const lockKey = (l: Lock) => `${l.who}-${l.mode}`

export function Scene({ step }: { step: Step }) {
  const { granted, queue, sessions, columns } = step
  const sessionX = 0.3

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`users (${columns}). Granted: ${granted.map(lockLabel).join(', ') || 'none'}. Queue: ${
        queue.map(lockLabel).join(', ') || 'empty'
      }. old ${TX[sessions.old.tx].label}, mig ${TX[sessions.mig.tx].label}, app ${TX[sessions.app.tx].label}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={4.3} y={0.3} w={3.2} d={3.1} tone="micro" label="table users" active={granted.length > 0} />
      <IsoPad x={4.3} y={4.2} w={3.2} d={4.2} tone="neutral" label="lock queue" active={queue.length > 0} />
      {(Object.keys(SESSION_Y) as Who[]).map((w) => (
        <IsoPad
          key={w}
          x={sessionX}
          y={SESSION_Y[w]}
          w={3.2}
          d={2.2}
          tone="macro"
          label={w}
          active={sessions[w].tx !== 'idle'}
        />
      ))}

      {(Object.keys(SESSION_Y) as Who[]).map((w) => (
        <IsoBlock
          key={`tx-${w}`}
          at={{ x: sessionX + 0.2, y: SESSION_Y[w] + 0.7, z: 0 }}
          w={2.8}
          d={0.8}
          h={0.2}
          tone={TX[sessions[w].tx].tone}
          label={TX[sessions[w].tx].label}
          labelOn="top"
          active={sessions[w].tx === 'waiting'}
        />
      ))}

      <IsoBlock
        at={{ x: 4.5, y: 0.5, z: 0 }}
        w={2.8}
        d={0.7}
        h={0.5}
        tone="macro"
        label={columns}
        labelOn="top"
      />

      <AnimatePresence>
        {granted.map((l, i) => (
          <IsoBlock
            key={lockKey(l)}
            at={{ x: 4.5, y: 1.4 + i * 1, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.3}
            tone={l.mode === 'excl' ? 'stack' : 'micro'}
            label={lockLabel(l)}
            labelOn="top"
            enterFrom={{ x: -4.2, y: SESSION_Y[l.who] - 1.4 - i, z: 0.8 }}
            exitTo={{ x: 0, y: 0, z: 1.2 }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {queue.map((l, i) => (
          <IsoBlock
            key={lockKey(l)}
            at={{ x: 4.5, y: 4.7 + i * 1.3, z: 0 }}
            w={2.8}
            d={0.9}
            h={0.3}
            tone="webapi"
            label={lockLabel(l)}
            labelOn="top"
            enterFrom={{ x: -4.2, y: SESSION_Y[l.who] - 4.7 - i * 1.3, z: 0.8 }}
            exitTo={{ x: 0, y: -2.6, z: 0.4 }}
          />
        ))}
      </AnimatePresence>

      {sessions.app.tx === 'waiting' && queue[0]?.who === 'mig' && (
        <IsoRing cx={sessionX + 1.6} cy={SESSION_Y.app + 1.1} r={1.4} spinning={false} tone="alert" />
      )}
      {sessions.mig.tx === 'failed' && (
        <IsoRing cx={sessionX + 1.6} cy={SESSION_Y.mig + 1.1} r={1.4} spinning={false} tone="alert" />
      )}
    </svg>
  )
}
