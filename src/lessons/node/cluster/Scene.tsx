import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoLink, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step, WorkerState } from './steps'

/*
 * Floor plan (world units, 1 = one tile):
 *
 *   primary pad   x 0..4.4,    y 0..2.6        port 8123 pad  x 5.4..10.4, y 0..2.6
 *                                              (socket block at x 5.7, request waits at x 8.2)
 *   workers pad   x 0..10.4,   y 4..7.2        slot i at x 0.3 + 3.4·i (worker 1, 2, 3)
 *
 * Dashed lines from the primary to each live worker are the IPC channels. A request block keeps
 * its id from the port to the worker that handles it. A crashed worker gets a still coral ring.
 */
const COLS = 10.4
const ROWS = 8.4

const PRIMARY = { x: 0, y: 0, w: 4.4, d: 2.6 }
const PORT = { x: 5.4, y: 0, w: 5, d: 2.6 }
const WORKERS = { x: 0, y: 4, w: 10.4, d: 3.2 }

const SLOT = { w: 2.9, d: 2.4, h: 1 }
const slotX = (i: number) => 0.3 + i * 3.4
const slotCentre = (i: number) => ({ x: slotX(i) + SLOT.w / 2, y: 4.4 + SLOT.d / 2 })
const REQ = { w: 1.9, d: 1.4, h: 0.45 }

const toneOf: Record<WorkerState, ShadeName> = {
  boot: 'macro',
  idle: 'neutral',
  busy: 'webapi',
  dead: 'neutral',
  closing: 'neutral',
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const focus = new Set(step.focus ?? [])
  const live = step.workers.filter((w) => w.state !== 'dead' && w.state !== 'closing')
  const req = step.req
  const reqAt =
    req === undefined
      ? undefined
      : req.at === 'port'
        ? { x: PORT.x + 2.8, y: 0.6, z: 0 }
        : { x: slotX(req.at) + 0.5, y: 4.9, z: SLOT.h }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.5)}
      className="h-auto w-full"
      role="img"
      aria-label={`Cluster. Primary ${step.primaryBusy ? 'running' : 'idle'}, port 8123 ${step.port ? 'open' : 'closed'}. ${
        step.workers.map((w) => `worker ${w.id}: ${w.state}`).join(', ') || 'No workers'
      }.${req ? ` Request ${req.path} ${req.at === 'port' ? 'waiting at the port' : `at worker ${req.at + 1}`}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {/* Pads, back to front */}
      <IsoPad {...PRIMARY} tone="stack" label="primary" active={focus.has('primary')} />
      <IsoPad {...PORT} tone="webapi" label="port 8123" active={focus.has('port')} />
      <IsoPad {...WORKERS} tone="neutral" label="workers" active={focus.has('workers')} />

      {/* IPC channels: drawn before the blocks so the blocks cover the ends. */}
      <AnimatePresence>
        {live.map((w) => (
          <IsoLink
            key={`ipc-${w.id}`}
            from={{ x: 2.2, y: 1.3, z: 0 }}
            to={{ ...slotCentre(w.slot), z: 0 }}
            color={shades.neutral.edge}
            dashed
          />
        ))}
      </AnimatePresence>

      {step.workers
        .filter((w) => w.state === 'dead')
        .map((w) => (
          <IsoRing key={`ring-${w.id}`} cx={slotCentre(w.slot).x} cy={slotCentre(w.slot).y} r={2} spinning tone="alert" />
        ))}

      <IsoBlock
        at={{ x: PRIMARY.x + 0.3, y: PRIMARY.y + 0.3, z: 0 }}
        w={3.8}
        d={2}
        h={0.8}
        tone={step.primaryBusy ? 'stack' : 'neutral'}
        label="primary"
        active={step.primaryBusy}
      />

      <AnimatePresence>
        {step.port && (
          <IsoBlock
            key="port-socket"
            at={{ x: PORT.x + 0.3, y: PORT.y + 0.3, z: 0 }}
            w={2.2}
            d={2}
            h={0.6}
            tone="webapi"
            label=":8123"
            enterFrom={{ x: -3, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 2 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {step.workers.map((w) => (
          <IsoBlock
            key={`workers-${w.id}`}
            at={{ x: slotX(w.slot), y: 4.4, z: 0 }}
            {...SLOT}
            tone={toneOf[w.state]}
            label={w.state === 'dead' ? `worker ${w.id} ✗` : `worker ${w.id}`}
            active={w.state === 'busy'}
            enterFrom={{ x: -2, y: -3, z: 2 }}
            exitTo={{ x: 0, y: 0, z: 2.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {req && reqAt && req.at !== 'port' && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={{ x: PORT.x + 1.4, y: 1.3, z: 0.6 }}
            to={{ ...slotCentre(req.at), z: SLOT.h }}
            color={shades.micro.top}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {req && reqAt && (
          <IsoBlock
            key={`req-${req.id}`}
            at={reqAt}
            {...REQ}
            tone={req.at === 'port' ? 'macro' : 'micro'}
            label={req.path}
            labelOn="top"
            enterFrom={{ x: 3, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: -4, z: 2 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
