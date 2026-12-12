import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 12 × 8. Client on the left, server on the right, the network lane between them.
 *
 *   browser pad    x 0.3..4.3,  y 0.3..7.7
 *     page         x 0.7..3.7,  y 1.0..2.4     the tab running poll() and EventSource
 *     log          x 0.7..3.7,  y 3.2 + j × 0.8   one thin plate per line the page has logged
 *   network lane   x 4.6..7.4,  y 0.3..7.7
 *     packet       x 5.0..7.0,  y 1.3..2.1     one request, response or pushed event at a time
 *     stream       x 4.4..7.6,  y 3.2..3.9     the open text/event-stream response, a pipe across the lane
 *   server pad     x 7.7..11.7, y 0.3..7.7
 *     server       x 8.2..11.2, y 1.0..2.4
 *     counters     x 8.0..11.4, y 4.6 / 5.8    polls and streams the server has counted
 *
 * A packet travels toward the side it is going to: requests fly in from the page, responses and pushes from the server.
 */
const COLS = 12
const ROWS = 8
const PACKET = { x: 5.0, y: 1.3, w: 2.0, d: 0.8, h: 0.4 }

export function Scene({ step }: { step: Step }) {
  const { packet, stream, polls, streams, seen, focus } = step
  const toServer = packet?.dir === 'request'
  // an empty poll answer ("0") carries nothing new, so it stays slate
  const packetTone =
    packet?.dir === 'request'
      ? 'stack'
      : packet?.dir === 'push'
        ? 'macro'
        : packet?.label === '0'
          ? 'neutral'
          : 'micro'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`${packet ? `${packet.label} ${toServer ? 'to the server' : 'to the page'}. ` : ''}${
        stream === 'open' ? 'An event stream is open. ' : ''
      }Server counted ${polls} polls and ${streams} streams. The page has logged ${seen.length} updates.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={4} d={7.4} tone="neutral" label="browser" active={focus === 'page'} />
      <IsoPad x={4.6} y={0.3} w={2.8} d={7.4} tone="macro" label="network" active={!!packet || stream === 'open'} />
      <IsoPad x={7.7} y={0.3} w={4} d={7.4} tone="neutral" label="server" active={focus === 'server'} />

      <IsoBlock key="page" at={{ x: 0.7, y: 1.0, z: 0 }} w={3} d={1.4} h={0.7} tone={focus === 'page' ? 'stack' : 'neutral'} label="page" />

      <AnimatePresence>
        {seen.map((line, j) => (
          <IsoBlock
            key={`seen-${line}`}
            at={{ x: 0.7, y: 3.2 + j * 0.8, z: 0 }}
            w={3}
            d={0.6}
            h={0.2}
            tone="micro"
            label={line}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1.2 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {stream && (
          <motion.g key="stream" initial={{ opacity: 0 }} animate={{ opacity: stream === 'open' ? 1 : 0.35 }} exit={{ opacity: 0 }}>
            <IsoBlock
              at={{ x: 4.4, y: 3.2, z: 0 }}
              w={3.2}
              d={0.7}
              h={0.15}
              tone={stream === 'open' ? 'macro' : 'neutral'}
              label={stream === 'open' ? 'event-stream' : 'closed'}
              labelOn="top"
            />
          </motion.g>
        )}
      </AnimatePresence>

      <IsoBlock key="server" at={{ x: 8.2, y: 1.0, z: 0 }} w={3} d={1.4} h={0.7} tone={focus === 'server' ? 'stack' : 'neutral'} label="node http" />
      <IsoBlock
        key="polls"
        at={{ x: 8.0, y: 4.6, z: 0 }}
        w={3.4}
        d={0.8}
        h={0.25}
        tone={focus === 'count' ? 'stack' : polls ? 'webapi' : 'neutral'}
        label={`polls ${polls}`}
        labelOn="top"
      />
      <IsoBlock
        key="streams"
        at={{ x: 8.0, y: 5.8, z: 0 }}
        w={3.4}
        d={0.8}
        h={0.25}
        tone={focus === 'count' ? 'stack' : streams ? 'micro' : 'neutral'}
        label={`streams ${streams}`}
        labelOn="top"
      />

      <AnimatePresence mode="popLayout">
        {packet && (
          <IsoBlock
            key={`packet-${packet.dir}-${packet.label}`}
            at={{ x: PACKET.x, y: PACKET.y, z: 0 }}
            w={PACKET.w}
            d={PACKET.d}
            h={PACKET.h}
            tone={packetTone}
            label={packet.label}
            enterFrom={toServer ? { x: -3.5, y: 0, z: 0 } : { x: 3.5, y: 0, z: 0 }}
            exitTo={toServer ? { x: 3.5, y: 0, z: 0 } : { x: -3.5, y: 0, z: 0 }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {packet && (
          <IsoArrow
            key={`arrow-${packet.dir}-${packet.label}`}
            from={toServer ? { x: PACKET.x + PACKET.w, y: PACKET.y + 0.4, z: 0.3 } : { x: PACKET.x, y: PACKET.y + 0.4, z: 0.3 }}
            to={toServer ? { x: 8.2, y: 1.7, z: 0.4 } : { x: 3.75, y: 1.7, z: 0.4 }}
            color={shades[packetTone].left}
            arc={0.5}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
