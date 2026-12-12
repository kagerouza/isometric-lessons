import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { Decl, DeclId, LayerId, Step } from './steps'

/*
 * Floor plan (world units), 13 × 6. One pad: the precedence of layers for the current contest.
 *
 *   precedence pad      x 0.2..12.8, y 0.2..6.0
 *     row r (0..3)      y 0.5 + 1.4 r, d 1.1   weakest at the back, strongest at the front
 *       layer plate     x 0.4..3.6   "1 reset" … "4 unlayered"
 *       slot 0          x 3.9..8.2   first declaration in that layer (w 4.3, about 19 characters)
 *       slot 1          x 8.4..12.7  second declaration in that layer
 *
 * When the contest becomes !important the rows slide into the reverse order; every declaration rides along
 * with its layer's row. Nothing rises, so no label is ever hidden.
 */
const COLS = 13
const ROWS = 6

const NORMAL: LayerId[] = ['reset', 'base', 'theme', 'unlayered']
const IMPORTANT: LayerId[] = ['unlayered', 'theme', 'base', 'reset']

const DECL: Record<DeclId, { layer: LayerId; slot: 0 | 1; label: string }> = {
  blue: { layer: 'base', slot: 0, label: '#go.btn blue' },
  green: { layer: 'theme', slot: 0, label: 'a green' },
  orange: { layer: 'theme', slot: 1, label: 'a orange !important' },
  red: { layer: 'unlayered', slot: 0, label: 'a red' },
  gray: { layer: 'reset', slot: 0, label: 'a gray !important' },
}

const rowY = (r: number) => 0.5 + r * 1.4

function tone(s: Decl['state']): ShadeName {
  return s === 'win' ? 'micro' : s === 'focus' ? 'stack' : s === 'out' ? 'webapi' : 'neutral'
}

export function Scene({ step }: { step: Step }) {
  const { mode, decls } = step
  const order = mode === 'important' ? IMPORTANT : NORMAL
  const winner = decls.find((x) => x.state === 'win')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1)}
      className="h-auto w-full"
      role="img"
      aria-label={`${mode === 'important' ? 'Important' : 'Normal'} contest, weakest to strongest: ${order.join(', ')}.${
        winner ? ` ${DECL[winner.id].label} applies.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad
        x={0.2}
        y={0.2}
        w={12.6}
        d={5.8}
        tone="macro"
        label={mode === 'important' ? '!important contest · front row wins' : 'normal contest · front row wins'}
        active
      />

      {NORMAL.map((layer) => {
        const r = order.indexOf(layer)
        return (
          <IsoBlock
            key={`layer-${layer}`}
            at={{ x: 0.4, y: rowY(r), z: 0 }}
            w={3.2}
            d={1.1}
            h={0.24}
            tone="macro"
            label={`${r + 1} ${layer}`}
            labelOn="top"
            active={winner ? DECL[winner.id].layer === layer : false}
          />
        )
      })}

      <AnimatePresence>
        {decls.map((x) => {
          const info = DECL[x.id]
          return (
            <IsoBlock
              key={`decl-${x.id}`}
              at={{ x: info.slot === 0 ? 3.9 : 8.4, y: rowY(order.indexOf(info.layer)), z: 0 }}
              w={4.3}
              d={1.1}
              h={0.24}
              tone={tone(x.state)}
              label={info.label}
              labelOn="top"
              active={x.state === 'focus' || x.state === 'win'}
              enterFrom={{ x: 0, y: 0, z: 1.5 }}
              exitTo={{ x: 0, y: 0, z: 1.5 }}
            />
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
