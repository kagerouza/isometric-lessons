import { AnimatePresence, motion } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import { LIFE, type Step, type Where } from './steps'

/*
 * Floor plan (world units), 12 × 8. Client on the left, server on the right, the service worker between them.
 *
 *   page pad        x 0.3..3.7,  y 0.3..7.7   controller plate at the back, finished fetches at the front
 *   service worker  x 4.3..7.7,  y 0.3..7.7   lifecycle plates at the back (installing → activated),
 *                                              cache v1 shelf at the front
 *   server pad      x 8.3..11.7, y 0.3..7.7   the local server, where sw.js and real responses come from
 *   request lane    y 3.4..4.6                 a dashed strip across all three zones; a request flies along it
 *
 * Everything is a thin plate with its label on top, so plates in front never hide labels behind them.
 */
const COLS = 12
const ROWS = 8
const ZONE_X: Record<Where, number> = { page: 0.5, sw: 4.5, server: 8.5 }
const LANE_Y = 3.6
const PLATE = { w: 3.0, d: 0.75, h: 0.25 }
const LIFE_Y = (i: number) => 0.5 + i * 0.65
const DONE_Y = (i: number) => 5.0 + i * 0.95

export function Scene({ step }: { step: Step }) {
  const { sw, life, controlled, script, cache, request, done, focus } = step
  const lifeTone = (i: number): ShadeName => (i === life ? 'stack' : i < life ? 'micro' : 'neutral')
  const reqTone: ShadeName = request?.state === 'ok' ? 'micro' : request?.state === 'miss' ? 'webapi' : 'stack'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${sw ? `Service worker ${LIFE[life]}` : 'No service worker'}; page ${
        controlled ? 'controlled' : 'not controlled'
      }; cache ${cache === 'empty' ? 'empty' : 'holds /note'}.${done.length ? ` Fetched: ${done.map((d) => d.label).join(', ')}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={3.4} d={7.4} tone="neutral" label="page" active={focus === 'page'} />
      <motion.g animate={{ opacity: sw ? 1 : 0.3 }} transition={{ duration: 0.26 }}>
        <IsoPad x={4.3} y={0.3} w={3.4} d={7.4} tone="macro" label="service worker" active={focus === 'sw' || focus === 'life'} />
      </motion.g>
      <IsoPad x={8.3} y={0.3} w={3.4} d={7.4} tone="neutral" label="server" active={focus === 'server'} />
      <IsoPad x={4.4} y={5.0} w={3.2} d={2.0} tone="macro" label="cache v1" active={focus === 'cache'} />
      <IsoPad x={0.4} y={3.4} w={11.2} d={1.2} tone="neutral" label="fetch" active={!!request} />

      <AnimatePresence>
        {controlled && (
          <IsoLink
            key="control"
            from={{ x: ZONE_X.page + PLATE.w, y: 1.0 }}
            to={{ x: ZONE_X.sw, y: 1.0 }}
            color={shades.micro.left}
            dashed
            active
          />
        )}
      </AnimatePresence>

      <IsoBlock
        key="controller"
        at={{ x: ZONE_X.page, y: 0.6, z: 0 }}
        w={PLATE.w}
        d={0.8}
        h={PLATE.h}
        tone={controlled ? 'micro' : 'neutral'}
        label={controlled ? 'controlled' : 'not controlled'}
        labelOn="top"
        active={focus === 'page' && !done.length}
      />
      <IsoBlock key="server" at={{ x: ZONE_X.server, y: 0.6, z: 0 }} w={PLATE.w} d={1.4} h={0.5} tone="neutral" label="localhost" labelOn="top" />

      <AnimatePresence>
        {sw &&
          LIFE.map((name, i) => (
            <IsoBlock
              key={`life-${name}`}
              at={{ x: ZONE_X.sw, y: LIFE_Y(i), z: 0 }}
              w={PLATE.w}
              d={0.5}
              h={0.18}
              tone={lifeTone(i)}
              label={name}
              labelOn="top"
              active={i === life && focus === 'life'}
              enterFrom={{ x: 0, y: 0, z: 1 }}
            />
          ))}
      </AnimatePresence>

      <AnimatePresence>
        {script && (
          <IsoBlock
            key="script"
            at={{ x: ZONE_X[script] + 0.6, y: LANE_Y, z: 0 }}
            w={1.8}
            d={0.6}
            h={0.25}
            tone="macro"
            label="sw.js"
            labelOn="top"
            enterFrom={{ x: ZONE_X.server - ZONE_X[script], y: 0, z: 0.6 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cache !== 'empty' && (
          <IsoBlock
            key="cached-note"
            at={{ x: 4.6, y: 5.6, z: 0 }}
            w={2.8}
            d={0.8}
            h={0.3}
            tone={cache === 'hit' ? 'micro' : 'macro'}
            label="/note → cached"
            labelOn="top"
            active={cache === 'hit'}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {done.map((d, i) => (
          <IsoBlock
            key={`done-${d.id}`}
            at={{ x: ZONE_X.page, y: DONE_Y(i), z: 0 }}
            w={PLATE.w}
            d={PLATE.d}
            h={PLATE.h}
            tone={d.ok ? 'micro' : 'webapi'}
            label={d.label}
            labelOn="top"
            enterFrom={{ x: ZONE_X.sw - ZONE_X.page, y: LANE_Y - DONE_Y(i), z: 0.4 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {request && (
          <IsoBlock
            key={`req-${request.id}`}
            at={{ x: ZONE_X[request.at], y: LANE_Y, z: 0 }}
            w={PLATE.w}
            d={0.8}
            h={0.35}
            tone={reqTone}
            label={request.state === 'miss' ? `${request.label} 404` : request.label}
            labelOn="top"
            active
            enterFrom={{ x: ZONE_X.page - ZONE_X[request.at], y: 0, z: 0.4 }}
            exitTo={{ x: ZONE_X.page - ZONE_X[request.at], y: 0, z: 0.4 }}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
