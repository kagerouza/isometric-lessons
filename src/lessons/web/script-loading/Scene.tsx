import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step, TagId, TagState } from './steps'

/*
 * Floor plan (world units), 11 × 9. Client on the left, server on the right, the network lane between them.
 *
 *   browser pad    x 0.3..5.0,  y 0.3..8.7
 *     tags         x 0.6..4.4,  y 0.5 + i × 1.0 (d 0.8)   the HTML, one thin plate per tag, top of the file at the back
 *     readyState   x 0.6..4.4,  y 7.6..8.4                 a plate on the front row, plus the event that fired
 *   network lane   x 5.3..7.5,  y 0.3..8.7   a packet beside each tag whose file is downloading
 *   server pad     x 7.8..10.8, y 0.3..8.7
 *     server       x 8.0..10.6, y 0.6..2.0
 *     delays       x 8.0..10.6, y 3.0 / 4.0  how long the server holds each file
 *
 * The parser is an arrow that points at the right end of the tag it is reading.
 */
const COLS = 11
const ROWS = 9
const ORDER: TagId[] = ['inline1', 'a', 'b', 'c', 'm', 'inline2', 'p']
const rowY = (id: TagId) => 0.5 + ORDER.indexOf(id)
const ROW = { x: 0.6, w: 3.8, d: 0.8, h: 0.25 }
const LABEL: Record<TagId, string> = {
  inline1: '<script> inline 1',
  a: 'src="a.js"',
  b: 'async b.js',
  c: 'defer c.js',
  m: 'module m.js',
  inline2: '<script> inline 2',
  p: '<p> end of HTML',
}
const FILE: Partial<Record<TagId, string>> = { a: 'a.js', b: 'b.js', c: 'c.js', m: 'm.js' }
const TONE: Record<TagState, ShadeName> = {
  idle: 'neutral',
  blocked: 'webapi',
  fetching: 'macro',
  queued: 'macro',
  ran: 'micro',
}

export function Scene({ step }: { step: Step }) {
  const { tags, parser, readyState, event, focus } = step
  const inFlight = ORDER.filter((id) => FILE[id] && (tags[id] === 'fetching' || tags[id] === 'blocked'))
  const parserAt = parser === 'end' ? undefined : parser

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`readyState ${readyState}${event ? `, ${event} fired` : ''}. ${ORDER.map(
        (id) => `${LABEL[id]}: ${tags[id]}`,
      ).join(', ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={4.7} d={8.4} tone="neutral" label="browser" active />
      <IsoPad x={5.3} y={0.3} w={2.2} d={8.4} tone="macro" label="network" active={inFlight.length > 0} />
      <IsoPad x={7.8} y={0.3} w={3} d={8.4} tone="neutral" label="server" />

      {ORDER.map((id) => (
        <IsoBlock
          key={`tag-${id}`}
          at={{ x: ROW.x, y: rowY(id), z: 0 }}
          w={ROW.w}
          d={ROW.d}
          h={ROW.h}
          tone={id === focus && tags[id] !== 'blocked' && tags[id] !== 'ran' ? 'stack' : TONE[tags[id]]}
          label={LABEL[id]}
          labelOn="top"
          active={id === focus}
        />
      ))}
      {tags.a === 'blocked' && <IsoRing cx={4.75} cy={rowY('a') + ROW.d / 2} r={0.22} spinning={false} tone="alert" />}

      <IsoBlock
        key="ready"
        at={{ x: ROW.x, y: 7.6, z: 0 }}
        w={ROW.w}
        d={0.8}
        h={0.3}
        tone={event ? 'stack' : readyState === 'loading' ? 'neutral' : 'micro'}
        label={event === 'load' ? 'load · complete' : (event ?? readyState)}
        labelOn="top"
      />

      <IsoBlock key="server" at={{ x: 8.0, y: 0.6, z: 0 }} w={2.6} d={1.4} h={0.7} tone="neutral" label="node http" />
      <IsoBlock
        key="delay-a"
        at={{ x: 8.0, y: 3.0, z: 0 }}
        w={2.6}
        d={0.7}
        h={0.2}
        tone={tags.a === 'blocked' ? 'webapi' : 'neutral'}
        label="a.js · 200 ms"
        labelOn="top"
      />
      <IsoBlock key="delay-rest" at={{ x: 8.0, y: 4.0, z: 0 }} w={2.6} d={0.7} h={0.2} tone="neutral" label="b c m · 0 ms" labelOn="top" />

      <AnimatePresence>
        {inFlight.map((id) => (
          <IsoBlock
            key={`packet-${id}`}
            at={{ x: 5.5, y: rowY(id), z: 0 }}
            w={1.8}
            d={ROW.d}
            h={0.2}
            tone={tags[id] === 'blocked' ? 'webapi' : 'macro'}
            label={FILE[id]}
            labelOn="top"
            enterFrom={{ x: 2.5, y: 0, z: 0 }}
            exitTo={{ x: -2.5, y: 0, z: 0 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {parserAt && (
          <IsoArrow
            key={`parser-${parserAt}`}
            from={{ x: ROW.x + ROW.w + 1.3, y: rowY(parserAt) + ROW.d / 2, z: 1.6 }}
            to={{ x: ROW.x + ROW.w + 0.05, y: rowY(parserAt) + ROW.d / 2, z: ROW.h }}
            color={shades.stack.left}
            arc={0.5}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
