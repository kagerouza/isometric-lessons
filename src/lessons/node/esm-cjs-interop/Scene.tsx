import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import { WORLD, type ModId, type ModState, type Step } from './steps'

/*
 * Floor plan (world units). Two loaders, each with its own cache, stepping (+3.8, −2.6) so they read
 * level: CommonJS (require.cache) on the left, the ES module map on the right, and the call that
 * crosses between them on a plate in the middle.
 *
 *   CommonJS pad   x 0.2..4.2,  y 5.4..9.4    slots: main 0 · old 1 · r.cjs 2
 *   bridge plate   centre (6.0, 4.8), w 3.2
 *   ESM pad        x 7.8..11.8, y 0.2..4.2    slots: app 0 · tla 1 · i.mjs 2
 *   module plate   x pad + 0.3, y pad + 0.35 + slot · 1.3, w 3.4, d 1.0 (labels on top)
 */
const COLS = 12.2
const ROWS = 9.8
const PADS = {
  cjs: { x: 0.2, y: 5.4, w: 4, d: 4 },
  esm: { x: 7.8, y: 0.2, w: 4, d: 4 },
}
const SLOT: Record<ModId, number> = { main: 0, old: 1, r: 2, app: 0, tla: 1, i: 2 }
const MOD = { w: 3.4, d: 1.0, h: 0.3 }
const BRIDGE = { x: 6.0, y: 4.8, w: 3.2, d: 1.2, h: 0.35 }

const toneOf: Record<ModState, ShadeName> = { run: 'stack', loaded: 'macro', done: 'micro', bad: 'webapi' }

const modAt = (id: ModId) => {
  const pad = PADS[WORLD[id]]
  return { x: pad.x + 0.3, y: pad.y + 0.35 + SLOT[id] * 1.3, z: 0 }
}
const centreOf = (id: ModId | 'bridge'): Point3 => {
  if (id === 'bridge') return { x: BRIDGE.x, y: BRIDGE.y, z: BRIDGE.h }
  const at = modAt(id)
  return { x: at.x + MOD.w / 2, y: at.y + MOD.d / 2, z: MOD.h }
}

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const { mods, bridge, arrow, ring } = step
  // Back to front by x + y, so a plate never covers the label of the one behind it.
  const ordered = [...mods].sort((a, b) => {
    const pa = modAt(a.id)
    const pb = modAt(b.id)
    return pa.x + pa.y - (pb.x + pb.y)
  })

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`CommonJS: ${mods
        .filter((x) => WORLD[x.id] === 'cjs')
        .map((x) => `${x.label} ${x.state}`)
        .join(', ')}. ESM: ${
        mods
          .filter((x) => WORLD[x.id] === 'esm')
          .map((x) => `${x.label} ${x.state}`)
          .join(', ') || 'empty'
      }.${bridge ? ` Crossing: ${bridge.label}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {ring === 'bridge' && <IsoRing cx={BRIDGE.x} cy={BRIDGE.y} r={1.7} spinning tone="alert" />}
      {ring === 'dual' &&
        (['i', 'r'] as const).map((id) => {
          const c = centreOf(id)
          return <IsoRing key={`ring-${id}`} cx={c.x} cy={c.y} r={1.9} spinning tone="alert" />
        })}

      <IsoPad {...PADS.esm} tone="macro" label="ES module map" active={mods.some((x) => WORLD[x.id] === 'esm' && x.state === 'run')} />
      <IsoPad {...PADS.cjs} tone="macro" label="require.cache" active={mods.some((x) => WORLD[x.id] === 'cjs' && x.state === 'run')} />

      <AnimatePresence>
        {ordered.map((x) => (
          <IsoBlock
            key={`mod-${x.id}`}
            at={modAt(x.id)}
            {...MOD}
            tone={toneOf[x.state]}
            label={x.label}
            labelOn="top"
            active={x.state === 'run' || x.state === 'bad'}
            enterFrom={{ x: 0, y: 0, z: 2 }}
            exitTo={{ x: 0, y: 0, z: 2 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {bridge && (
          <IsoBlock
            key={`bridge-${bridge.label}`}
            at={{ x: BRIDGE.x - BRIDGE.w / 2, y: BRIDGE.y - BRIDGE.d / 2, z: 0 }}
            w={BRIDGE.w}
            d={BRIDGE.d}
            h={BRIDGE.h}
            tone={bridge.tone}
            label={bridge.label}
            labelOn="top"
            active={bridge.tone === 'stack'}
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {arrow && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={centreOf(arrow.from)}
            to={centreOf(arrow.to)}
            color={bridge?.tone === 'webapi' ? shades.webapi.top : bridge?.tone === 'micro' ? shades.micro.top : shades.stack.top}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
