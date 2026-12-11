import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type Point3 } from '../../iso'
import type { Step, TrapName, Zone } from './steps'

/*
 * Floor plan (world units): caller → proxy → target along +x.
 *
 *   caller  x 0..3  | proxy (handler) x 4..7 | target x 8..11
 *   all pads y 0.5..4.7; plates in rows at y +0.3, +1.25, +2.2, +3.15.
 *   The operation block hovers at z 2.3 over the pad it has reached.
 */
const COLS = 11
const ROWS = 5.9
const PAD_Y = 0.5
const PAD_D = 4.2
const PAD_W = 3
const padX: Record<Zone, number> = { caller: 0, proxy: 4, target: 8 }
const traps: TrapName[] = ['get', 'set', 'has']

const rowAt = (zone: Zone, row: number): Point3 => ({ x: padX[zone] + 0.15, y: PAD_Y + 0.3 + row * 0.95, z: 0 })
const plate = { w: 2.7, d: 0.75, h: 0.4 }

function anchor(zone: Zone): Point3 {
  return { x: padX[zone] + PAD_W / 2, y: PAD_Y + PAD_D - 0.35, z: 0.5 }
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const op = step.op
  const flow = step.flow
  // A hop from caller to target skips over the proxy, so lift it higher.
  const longHop = flow && Math.abs(padX[flow.from] - padX[flow.to]) > 4

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3.3)}
      className="h-auto w-full"
      role="img"
      aria-label={`Proxy scene. ${step.proxy ? 'A proxy stands between the caller and target.' : 'Only target exists.'} target has ${step.props
        .map((p) => p.label)
        .join(', ')}.${op ? ` Operation ${op.label} is at the ${op.at}.` : ''}${step.trap ? ` The ${step.trap} trap is running.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad x={padX.caller} y={PAD_Y} w={PAD_W} d={PAD_D} tone="neutral" label="caller" active={op?.at === 'caller'} />
      <AnimatePresence>
        {step.proxy && (
          <motion.g key="pad-proxy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IsoPad x={padX.proxy} y={PAD_Y} w={PAD_W} d={PAD_D} tone="micro" label="proxy" active={op?.at === 'proxy'} />
          </motion.g>
        )}
      </AnimatePresence>
      <IsoPad x={padX.target} y={PAD_Y} w={PAD_W} d={PAD_D} tone="macro" label="target" active={op?.at === 'target'} />

      {/* Caller: the script that holds both references. */}
      <IsoBlock key="caller-script" at={rowAt('caller', 0)} {...plate} tone="neutral" label="script" labelOn="top" />
      <AnimatePresence>
        {step.proxy && (
          <IsoBlock key="caller-user" at={rowAt('caller', 1)} {...plate} tone="neutral" label="user → proxy" labelOn="top" />
        )}
      </AnimatePresence>

      {/* Handler traps */}
      <AnimatePresence>
        {step.proxy &&
          traps.map((t, row) => (
            <IsoBlock
              key={`proxy-${t}`}
              at={rowAt('proxy', row)}
              {...plate}
              tone={step.trap === t ? 'stack' : 'micro'}
              label={`${t} trap`}
              labelOn="top"
              active={step.trap === t}
              enterFrom={{ x: 0, y: 0, z: 1.5 }}
            />
          ))}
      </AnimatePresence>

      {/* Target's own properties */}
      <AnimatePresence>
        {step.props.map((p, row) => (
          <IsoBlock
            key={`target-${p.id}`}
            at={rowAt('target', row)}
            {...plate}
            tone={step.hit === p.id ? 'stack' : 'macro'}
            label={p.label}
            labelOn="top"
            active={step.hit === p.id}
            enterFrom={{ x: -3, y: 0, z: 2 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {flow && (
          <IsoArrow
            key={`flow-${stepIndex}`}
            from={anchor(flow.from)}
            to={anchor(flow.to)}
            color={shades.stack.edge}
            arc={longHop ? 2.6 : 1.2}
          />
        )}
      </AnimatePresence>

      {/* The operation in flight: one id per operation, so it slides from pad to pad. */}
      <AnimatePresence>
        {op && (
          <IsoBlock
            key={`op-${op.id}`}
            at={{ x: padX[op.at], y: PAD_Y + 0.2, z: 2.3 }}
            w={PAD_W}
            d={1}
            h={0.5}
            tone={op.state === 'rejected' ? 'webapi' : 'stack'}
            label={op.label}
            active={op.state !== undefined}
            enterFrom={{ x: -3, y: 0, z: 0 }}
            exitTo={{ x: 0, y: 0, z: 2 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
