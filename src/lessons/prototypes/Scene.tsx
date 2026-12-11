import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor, type ShadeName } from '../../iso'
import { chain, type Step } from './steps'

/*
 * Floor plan (world units): the chain runs along +x, one pad per object.
 *
 *   rex  x 0..3 | Dog.prototype x 4..7 | Animal.prototype x 8..11 | Object.prototype x 12..15 | null x 16..17.5
 *   all pads y 0.5..3.7; property blocks in rows at y +0.3, +1.25, +2.2.
 *   The lookup probe hovers at z 2.3 over the pad it is checking.
 */
const COLS = 18
const ROWS = 5.2
const PAD_Y = 0.5
const PAD_D = 3.2
const padX = [0, 4, 8, 12, 16]
const padW = [3, 3, 3, 3, 1.5]
const tones: ShadeName[] = ['stack', 'micro', 'macro', 'neutral', 'webapi']

const props: string[][] = [
  ['name'],
  ['constructor', 'bark'],
  ['constructor', 'speak'],
  ['constructor', 'toString', 'valueOf'],
  [],
]

const propLabel = (k: string) => (k === 'name' ? "name: 'Rex'" : k)

export function Scene({ step }: { step: Step }) {
  const p = step.probe
  const visible = (i: number) => i > 0 || step.rex

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 3.3)}
      className="h-auto w-full"
      role="img"
      aria-label={`Prototype chain: ${chain.filter((_, i) => visible(i)).join(' → ')}.${
        p ? ` Looking up ${p.key} on ${chain[p.at]}: ${p.hit ? 'found' : 'not here'}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {chain.map((name, i) => (
        <AnimatePresence key={name}>
          {visible(i) && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <IsoPad
                x={padX[i]}
                y={PAD_Y}
                w={padW[i]}
                d={PAD_D}
                tone={tones[i]}
                label={name}
                active={p?.at === i}
              />
            </motion.g>
          )}
        </AnimatePresence>
      ))}

      {/* [[Prototype]] links */}
      <AnimatePresence>
        {chain.slice(0, -1).map((name, i) =>
          visible(i) ? (
            <IsoArrow
              key={`link-${name}`}
              from={{ x: padX[i] + padW[i] - 0.2, y: PAD_Y + PAD_D - 0.3, z: 0.1 }}
              to={{ x: padX[i + 1] + 0.2, y: PAD_Y + PAD_D - 0.3, z: 0.1 }}
              color={shades.neutral.edge}
              arc={0.7}
            />
          ) : null,
        )}
      </AnimatePresence>

      {/* Properties, back row first */}
      {chain.map((name, i) => (
        <AnimatePresence key={`props-${name}`}>
          {visible(i) &&
            props[i].map((k, row) => (
              <IsoBlock
                key={`${name}-${k}`}
                at={{ x: padX[i] + 0.2, y: PAD_Y + 0.3 + row * 0.95, z: 0 }}
                w={2.6}
                d={0.75}
                h={0.4}
                tone={tones[i]}
                label={propLabel(k)}
                labelOn="top"
                active={p?.at === i && p.hit === k}
              />
            ))}
        </AnimatePresence>
      ))}

      {/* The lookup probe: one per key, so each lookup drops in fresh and then slides along the chain. */}
      <AnimatePresence>
        {p && (
          <IsoBlock
            key={`probe-${p.key}`}
            at={{ x: padX[p.at] + (padW[p.at] - 2.6) / 2, y: PAD_Y + 0.2, z: 2.3 }}
            w={2.6}
            d={1}
            h={0.5}
            tone={p.hit ? 'stack' : p.at === 4 ? 'webapi' : 'neutral'}
            label={`.${p.key}${p.hit ? ' ✓' : p.at === 4 ? ' → undef' : ' ?'}`}
            active
            enterFrom={{ x: -2, y: 0, z: 2 }}
            exitTo={{ x: 0, y: 0, z: 2 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
