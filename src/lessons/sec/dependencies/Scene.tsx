import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { File, Step, Token } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the command
 * you run on the left, what npm does in the middle, the files on your machine afterwards on the right.
 *
 *   you      x 0.3..3.5   y 5.4..8.4   the command (block) + its flags or where it runs (plate)
 *   npm      x 4.1..7.7   y 2.8..7.6   one plate per thing npm does, back to front
 *   machine  x 8.1..11.7  y 0.2..4.4   node_modules, the lockfile, the file the script writes
 */
const COLS = 12
const ROWS = 9
const LEFT = { x: 0.3, y: 5.4 }
const MID = { x: 4.1, y: 2.8 }
const RIGHT = { x: 8.1, y: 0.2 }

const TOKEN: Record<Token['kind'], ShadeName> = { code: 'macro', data: 'micro', inject: 'webapi', dead: 'neutral' }
const FILE: Record<File['state'], ShadeName> = { rest: 'neutral', ok: 'micro', leak: 'webapi' }

export function Scene({ step }: { step: Step }) {
  const { command, how, pieces, files } = step
  const leaks = files.map((f, i) => ({ f, i })).filter(({ f }) => f.state === 'leak')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${command ? `${command}, ${how}` : how}. npm: ${
        pieces.length ? pieces.map((p) => `${p.label} (${p.kind})`).join(', ') : 'idle'
      }. Machine: ${files.map((f) => `${f.label} ${f.state}`).join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={LEFT.x} y={LEFT.y} w={3.2} d={3} tone="stack" label="you" active={!!command} />
      <IsoPad x={MID.x} y={MID.y} w={3.6} d={4.8} tone="macro" label="npm" active={pieces.length > 0} />
      <IsoPad x={RIGHT.x} y={RIGHT.y} w={3.6} d={4.2} tone="micro" label="machine" active />

      {/* Back to front: the machine, npm, then you. */}
      {files.map((f, i) => (
        <IsoBlock
          key={f.id}
          at={{ x: RIGHT.x + 0.2, y: RIGHT.y + 0.4 + i * 1.2, z: 0 }}
          w={3.2}
          d={0.9}
          h={f.state === 'rest' ? 0.15 : 0.35}
          tone={FILE[f.state]}
          label={f.label}
          labelOn="top"
          active={f.state !== 'rest'}
        />
      ))}
      {leaks.map(({ f, i }) => (
        <IsoRing
          key={`ring-${f.id}`}
          cx={RIGHT.x + 1.8}
          cy={RIGHT.y + 0.85 + i * 1.2}
          r={1.2}
          spinning={false}
          tone="alert"
        />
      ))}

      <AnimatePresence>
        {pieces.map((t, i) => (
          <IsoBlock
            key={`${command ?? how}-${i}-${t.label}`}
            at={{ x: MID.x + 0.2, y: MID.y + 0.3 + i * 0.85, z: 0 }}
            w={3.2}
            d={0.7}
            h={t.kind === 'dead' ? 0.1 : 0.25}
            tone={TOKEN[t.kind]}
            label={t.label}
            labelOn="top"
            active={t.kind === 'inject'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {command && (
          <IsoBlock
            key={`cmd-${command}`}
            at={{ x: LEFT.x + 0.2, y: LEFT.y + 0.3, z: 0 }}
            w={2.8}
            d={1.2}
            h={0.6}
            tone="stack"
            label={command}
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: LEFT.x + 0.1, y: LEFT.y + 1.9, z: 0 }}
        w={3}
        d={0.8}
        h={0.2}
        tone={how === 'ignore-scripts' ? 'micro' : 'neutral'}
        label={how}
        labelOn="top"
      />
    </svg>
  )
}
