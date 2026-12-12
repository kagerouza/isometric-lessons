import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step, Zone } from './steps'

/*
 * Floor plan (world units), 12 × 8. Two rows of three pads.
 *
 *   back row   y 0.3..3.1   float8 (x 0.3)   numeric (x 4.3)   JS (x 8.3): what node-postgres returned
 *   front row  y 4.5..7.3   timestamp (x 0.3)   timestamptz (x 4.3)   session (x 8.3): its TimeZone setting
 *
 * Money pads hold one 0.1 block per row, stacked upward at the back, and the sum as a thin plate in front. Time pads
 * hold what is stored (a block) and, for timestamptz, how this session shows it (a plate in front).
 */
const COLS = 12
const ROWS = 8
const W = 3.4
const PAD: Record<Zone, { x: number; y: number }> = {
  float: { x: 0.3, y: 0.3 },
  numeric: { x: 4.3, y: 0.3 },
  js: { x: 8.3, y: 0.3 },
  ts: { x: 0.3, y: 4.5 },
  tstz: { x: 4.3, y: 4.5 },
  session: { x: 8.3, y: 4.5 },
}
const NAMES: Record<Zone, string> = {
  float: 'float8',
  numeric: 'numeric(12, 2)',
  js: 'in JavaScript',
  ts: 'timestamp',
  tstz: 'timestamptz',
  session: 'session',
}
const PAD_TONE: Record<Zone, ShadeName> = {
  float: 'macro',
  numeric: 'macro',
  js: 'micro',
  ts: 'macro',
  tstz: 'macro',
  session: 'neutral',
}

/** A thin plate in front of a pad, for a result or setting. */
function Plate({ zone, id, label, tone, row = 0 }: { zone: Zone; id: string; label: string; tone: ShadeName; row?: number }) {
  const p = PAD[zone]
  return (
    <IsoBlock
      key={id}
      at={{ x: p.x + 0.3, y: p.y + 1.7 + row * 0.95, z: 0 }}
      w={2.8}
      d={0.8}
      h={0.2}
      tone={tone}
      label={label}
      labelOn="top"
      enterFrom={{ x: 0, y: 0, z: 1 }}
      exitTo={{ x: 0, y: 0, z: 1 }}
    />
  )
}

export function Scene({ step }: { step: Step }) {
  const { focus, rows, floatSum, numericSum, zone, ts, tstz, js } = step
  const zones = Object.keys(PAD) as Zone[]

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Session time zone ${zone}. ${rows} rows of 0.1.${floatSum ? ` float8 sum ${floatSum}.` : ''}${
        numericSum ? ` numeric sum ${numericSum}.` : ''
      }${ts ? ` timestamp ${ts}.` : ''}${tstz ? ` timestamptz stores ${tstz.stored}, shown as ${tstz.shown}.` : ''}${
        js.length ? ` JavaScript got ${js.join(', ')}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      {zones.map((z) => (
        <IsoPad key={z} x={PAD[z].x} y={PAD[z].y} w={W} d={2.8} tone={PAD_TONE[z]} label={NAMES[z]} active={z === focus} />
      ))}

      {/* Back row, left to right. */}
      {(['float', 'numeric'] as const).map((z) => (
        <g key={`money-${z}`}>
          <AnimatePresence>
            {Array.from({ length: rows }, (_, i) => (
              <IsoBlock
                key={`${z}-row-${i}`}
                at={{ x: PAD[z].x + 0.3, y: PAD[z].y + 0.3, z: i * 0.52 }}
                w={1.4}
                d={1.1}
                h={0.48}
                tone="macro"
                label="0.1"
                enterFrom={{ x: 0, y: 0, z: 1.5 }}
                exitTo={{ x: 0, y: 0, z: 1.5 }}
              />
            ))}
          </AnimatePresence>
          <AnimatePresence>
            {(z === 'float' ? floatSum : numericSum) && (
              <Plate
                zone={z}
                id={`${z}-sum`}
                label={`sum ${z === 'float' ? floatSum : numericSum}`}
                tone={z === focus ? 'stack' : z === 'float' ? 'webapi' : 'micro'}
              />
            )}
          </AnimatePresence>
        </g>
      ))}
      {floatSum && <IsoRing cx={PAD.float.x + 1.7} cy={PAD.float.y + 2.1} r={1.2} spinning={false} tone="alert" />}

      <AnimatePresence>
        {js.map((label, i) => (
          <Plate
            key={`js-${i}`}
            zone="js"
            id={`js-${i}`}
            label={label}
            row={i - 1.3}
            tone={focus === 'js' && i === js.length - 1 ? 'stack' : 'micro'}
          />
        ))}
      </AnimatePresence>

      {/* Front row. */}
      <AnimatePresence>
        {ts && (
          <IsoBlock
            key="ts"
            at={{ x: PAD.ts.x + 0.3, y: PAD.ts.y + 0.3, z: 0 }}
            w={2.8}
            d={1.1}
            h={0.6}
            tone={focus === 'ts' ? 'stack' : 'neutral'}
            label={`${ts} (zone?)`}
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {tstz && (
          <IsoBlock
            key="tstz"
            at={{ x: PAD.tstz.x + 0.3, y: PAD.tstz.y + 0.3, z: 0 }}
            w={2.8}
            d={1.1}
            h={0.6}
            tone="macro"
            label={tstz.stored}
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {tstz && (
          <Plate
            key={`shown-${tstz.shown}`}
            zone="tstz"
            id={`shown-${tstz.shown}`}
            label={`→ ${tstz.shown}`}
            tone={focus === 'tstz' ? 'stack' : 'micro'}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        <Plate
          key={`zone-${zone}`}
          zone="session"
          id={`zone-${zone}`}
          label={zone}
          tone={focus === 'session' ? 'stack' : 'neutral'}
        />
      </AnimatePresence>
    </svg>
  )
}
