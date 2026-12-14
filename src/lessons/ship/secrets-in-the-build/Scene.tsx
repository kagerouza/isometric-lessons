import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { EnvVar, Piece, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the build
 * machine's environment on the left, the build's define rules in the middle, the shipped bundle on the right.
 *
 *   env      x 0.3..3.5   y 5.4..8.4   one plate per variable; coral once its value has reached the bundle
 *   define   x 4.1..7.7   y 2.8..7.0   the replacements the build applies this step
 *   bundle   x 8.1..11.7  y 0.2..4.6   what ships to the browser, one plate per piece; leaks and errors get a ring
 */
const COLS = 12
const ROWS = 9
const ENV = { x: 0.3, y: 5.4 }
const DEF = { x: 4.1, y: 2.8 }
const OUT = { x: 8.1, y: 0.2 }

const VAR: Record<EnvVar['state'], ShadeName> = { server: 'macro', focus: 'stack', leaked: 'webapi' }
const PIECE: Record<Piece['state'], ShadeName> = {
  run: 'stack',
  safe: 'micro',
  leak: 'webapi',
  error: 'webapi',
  plain: 'neutral',
}
const fromLeft = { x: -3.8, y: 2.6, z: 0.6 }
const lift = { x: 0, y: 0, z: 1 }

export function Scene({ step }: { step: Step }) {
  const { env, rules, bundle } = step
  const rowY = (i: number) => OUT.y + 0.3 + i * 1.1
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Build environment: ${env.map((v) => `${v.label} (${v.state})`).join(', ') || 'not shown'}. Define: ${
        rules.map((r) => r.label).join(', ') || 'nothing'
      }. Bundle: ${bundle.map((b) => `${b.label} (${b.state})`).join(', ') || 'empty'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={ENV.x} y={ENV.y} w={3.2} d={3} tone="macro" label="build env" active={env.length > 0} />
      <IsoPad x={DEF.x} y={DEF.y} w={3.6} d={4.2} tone="stack" label="define" active={rules.some((r) => r.state === 'run')} />
      <IsoPad x={OUT.x} y={OUT.y} w={3.6} d={4.4} tone="micro" label="bundle.js" active={bundle.length > 0} />

      {/* Back to front: the bundle, the rules, then the environment. Rings first, under the plates. */}
      {bundle.map((b, i) =>
        b.state === 'leak' || b.state === 'error' ? (
          <IsoRing key={`ring-${b.id}`} cx={OUT.x + 1.8} cy={rowY(i) + 0.4} r={0.9} spinning={false} tone="alert" />
        ) : null,
      )}
      <AnimatePresence mode="popLayout">
        {bundle.map((b, i) => (
          <IsoBlock
            key={b.id}
            at={{ x: OUT.x + 0.2, y: rowY(i), z: 0 }}
            w={3.2}
            d={0.8}
            h={b.state === 'leak' || b.state === 'error' ? 0.35 : 0.2}
            tone={PIECE[b.state]}
            label={b.label}
            labelOn="top"
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {rules.map((r, i) => (
          <IsoBlock
            key={r.id}
            at={{ x: DEF.x + 0.2, y: DEF.y + 0.4 + i * 1.1, z: 0 }}
            w={3.2}
            d={0.8}
            h={0.25}
            tone={PIECE[r.state]}
            label={r.label}
            labelOn="top"
            active={r.state === 'run'}
            enterFrom={fromLeft}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {env.map((v, i) => (
          <IsoBlock
            key={v.id}
            at={{ x: ENV.x + 0.2, y: ENV.y + 0.3 + i * 1.0, z: 0 }}
            w={2.8}
            d={0.7}
            h={v.state === 'leaked' ? 0.35 : 0.2}
            tone={VAR[v.state]}
            label={v.label}
            labelOn="top"
            active={v.state === 'focus'}
            enterFrom={{ x: 0, y: 1, z: 0.6 }}
            exitTo={lift}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
