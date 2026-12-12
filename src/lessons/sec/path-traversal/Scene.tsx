import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step, Thing, Token } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the request on
 * the left, the path or command line as it is interpreted in the middle, the disk or the processes on the right.
 *
 *   request  x 0.3..3.5   y 5.4..8.4   the input (block) + how it is used (plate)
 *   parts    x 4.1..7.7   y 2.8..7.6   one plate per piece, back to front; the check or the whole value (front)
 *   right    x 8.1..11.7  y 0.2..4.4   files, or the processes that ran
 */
const COLS = 12
const ROWS = 9
const REQ = { x: 0.3, y: 5.4 }
const MID = { x: 4.1, y: 2.8 }
const RIGHT = { x: 8.1, y: 0.2 }

const TOKEN: Record<Token['kind'], ShadeName> = { code: 'macro', data: 'micro', inject: 'webapi', dead: 'neutral' }
const THING: Record<Thing['state'], ShadeName> = { rest: 'neutral', ok: 'micro', leak: 'webapi' }
const MODE: Record<Step['mode'], { label: string; tone: ShadeName }> = {
  join: { label: 'path.join', tone: 'neutral' },
  check: { label: 'resolve + check', tone: 'micro' },
  shell: { label: 'shell string', tone: 'neutral' },
  array: { label: 'args array', tone: 'micro' },
}

export function Scene({ step }: { step: Step }) {
  const { input, mode, parts, inside, value, place, things } = step
  const leaks = things.map((t, i) => ({ t, i })).filter(({ t }) => t.state === 'leak')
  const front = parts.length * 0.85 + 0.6

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Input: ${input ?? 'none'}, used as ${MODE[mode].label}. Pieces: ${
        parts.length ? parts.map((p) => `${p.label} (${p.kind})`).join(' ') : 'none'
      }${inside === undefined ? '' : inside ? '; inside files/' : '; outside files/, refused'}${
        value ? `; one argument: ${value}` : ''
      }. ${place}: ${things.length ? things.map((t) => `${t.label} ${t.state}`).join(', ') : 'nothing ran'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={REQ.x} y={REQ.y} w={3.2} d={3} tone="stack" label="request" active={!!input} />
      <IsoPad
        x={MID.x}
        y={MID.y}
        w={3.6}
        d={4.8}
        tone="macro"
        label={place === 'disk' ? 'path' : 'command'}
        active={parts.length > 0}
      />
      <IsoPad x={RIGHT.x} y={RIGHT.y} w={3.6} d={4.2} tone="micro" label={place} active />

      {/* Back to front: the right pad, the middle, then the request. */}
      <AnimatePresence>
        {things.map((t, i) => (
          <IsoBlock
            key={`${place}-${t.id}`}
            at={{ x: RIGHT.x + 0.2, y: RIGHT.y + 0.4 + i * 1.2, z: 0 }}
            w={3.2}
            d={0.9}
            h={t.state === 'rest' ? 0.3 : 0.55}
            tone={THING[t.state]}
            label={t.label}
            labelOn="top"
            active={t.state !== 'rest'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      {leaks.map(({ t, i }) => (
        <IsoRing
          key={`ring-${t.id}`}
          cx={RIGHT.x + 1.8}
          cy={RIGHT.y + 0.85 + i * 1.2}
          r={1.4}
          spinning={false}
          tone="alert"
        />
      ))}

      <AnimatePresence>
        {parts.map((p, i) => (
          <IsoBlock
            key={`${mode}-${i}-${p.label}`}
            at={{ x: MID.x + 0.2, y: MID.y + 0.3 + i * 0.85, z: 0 }}
            w={3.2}
            d={0.7}
            h={p.kind === 'dead' ? 0.1 : 0.25}
            tone={TOKEN[p.kind]}
            label={p.label}
            labelOn="top"
            active={p.kind === 'inject'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {inside !== undefined && (
          <IsoBlock
            key={`check-${inside}`}
            at={{ x: MID.x + 0.2, y: MID.y + front, z: 0 }}
            w={3.2}
            d={0.8}
            h={0.45}
            tone={inside ? 'micro' : 'macro'}
            label={inside ? 'inside: read' : 'outside: refused'}
            labelOn="top"
            active={!inside}
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
        {value && (
          <IsoBlock
            key={`value-${value}`}
            at={{ x: MID.x + 0.2, y: MID.y + front, z: 0 }}
            w={3.2}
            d={0.8}
            h={0.45}
            tone="micro"
            label={value}
            labelOn="top"
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {input && (
          <IsoBlock
            key={`in-${input}`}
            at={{ x: REQ.x + 0.2, y: REQ.y + 0.3, z: 0 }}
            w={2.8}
            d={1.2}
            h={0.6}
            tone="stack"
            label={input}
            labelOn="top"
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock
        at={{ x: REQ.x + 0.2, y: REQ.y + 1.9, z: 0 }}
        w={2.8}
        d={0.8}
        h={0.2}
        tone={MODE[mode].tone}
        label={MODE[mode].label}
        labelOn="top"
      />
    </svg>
  )
}
