import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type Point3 } from '../../../iso'
import type { RouteId, Step, Where } from './steps'

/*
 * Floor plan (world units), 14 × 9. The build sits on the back row, the request path runs left to
 * right across the front.
 *
 *   build pad    x 0.3..13.7, y 0.3..2.1   plates: proxy entry (0.6, 0.6) w 5.6 · runtime (6.8, 0.6) w 2.6
 *   browser pad  x 0.3..3.3,  y 3.0..8.6   response plate (0.5, 3.3) w 2.6
 *   matcher pad  x 3.6..6.2,  y 3.0..8.6
 *   proxy pad    x 6.5..9.3,  y 3.0..8.6   proxy() block (6.8, 3.4) w 2.2
 *   routes pad   x 9.6..13.7, y 3.0..8.6   five plates at x 9.9, y 3.3 + 1.0 i
 *   the request token travels along y 6.6 at x 0.5 / 3.8 / 6.8
 */
const COLS = 14
const ROWS = 9

const TOKEN_X: Record<Where, number> = { browser: 0.5, matcher: 3.8, proxy: 6.8 }
const TOKEN_Y = 6.6
const ROUTES: { id: RouteId; label: string }[] = [
  { id: 'new', label: 'app/new' },
  { id: 'docs', label: 'app/docs' },
  { id: 'docsV2', label: 'app/docs-v2' },
  { id: 'logo', label: 'public/logo.png' },
  { id: 'static', label: '_next/static' },
]
const routeY = (id: RouteId) => 3.3 + ROUTES.findIndex((r) => r.id === id) * 1.0

const tokenTop = (at: Where): Point3 => ({ x: TOKEN_X[at] + 1.1, y: TOKEN_Y + 0.45, z: 0.5 })
const routeMid = (id: RouteId): Point3 => ({ x: 11.5, y: routeY(id) + 0.4, z: 0.15 })

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const { focus, build, token } = step
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Build: ${build.label}${build.runtime ? `, runtime ${build.runtime}` : ''}${step.error ? ', build failed' : ''}. ${
        token ? `Request ${token.label} at the ${token.at}.` : 'No request.'
      } ${step.running ? 'proxy() is running.' : ''} ${step.served ? `Answered by ${ROUTES.find((r) => r.id === step.served)?.label}.` : ''} ${
        step.response ? `Browser got ${step.response}.` : ''
      }`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      <IsoPad x={0.3} y={0.3} w={13.4} d={1.8} tone="macro" label="build" active={focus === 'build'} />
      <IsoPad x={0.3} y={3.0} w={3.0} d={5.6} tone="micro" label="browser" active={focus === 'browser'} />
      <IsoPad x={3.6} y={3.0} w={2.6} d={5.6} tone="neutral" label="matcher" active={focus === 'matcher'} />
      <IsoPad x={6.5} y={3.0} w={2.8} d={5.6} tone="webapi" label="proxy.ts" active={focus === 'proxy'} />
      <IsoPad x={9.6} y={3.0} w={4.1} d={5.6} tone="neutral" label="app + public" active={focus === 'routes'} />

      {step.error && <IsoRing cx={3.4} cy={1.2} r={1.5} spinning tone="alert" label="build error" />}

      <IsoBlock at={{ x: 0.6, y: 0.6, z: 0 }} w={5.6} d={1.1} h={0.2} tone={step.error ? 'neutral' : 'macro'} label={build.label} labelOn="top" />
      <AnimatePresence>
        {build.runtime && (
          <IsoBlock
            key={`runtime-${build.runtime}`}
            at={{ x: 6.8, y: 0.6, z: 0 }}
            w={2.6}
            d={1.1}
            h={0.2}
            tone={build.runtime === 'nodejs' ? 'macro' : 'webapi'}
            label={build.runtime}
            labelOn="top"
            active={focus === 'build'}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {step.response && (
          <IsoBlock
            key={`resp-${step.response}`}
            at={{ x: 0.5, y: 3.3, z: 0 }}
            w={2.6}
            d={1.3}
            h={0.15}
            tone="micro"
            label={step.response}
            labelOn="top"
            enterFrom={{ x: 3, y: 0, z: 1 }}
          />
        )}
      </AnimatePresence>

      <IsoBlock at={{ x: 6.8, y: 3.4, z: 0 }} w={2.2} d={1.4} h={0.8} tone={step.running ? 'stack' : 'neutral'} label="proxy()" active={step.running} />

      {ROUTES.map((r) => (
        <IsoBlock
          key={`route-${r.id}`}
          at={{ x: 9.9, y: routeY(r.id), z: 0 }}
          w={3.6}
          d={0.8}
          h={0.15}
          tone={step.served === r.id ? 'micro' : 'neutral'}
          label={r.label}
          labelOn="top"
        />
      ))}

      <AnimatePresence>
        {token && (
          <IsoBlock
            key={`token-${token.id}`}
            at={{ x: TOKEN_X[token.at], y: TOKEN_Y, z: 0 }}
            w={2.2}
            d={0.9}
            h={0.4}
            tone={token.at === 'proxy' && step.running ? 'stack' : 'webapi'}
            label={token.label}
            enterFrom={{ x: -2, y: 0, z: 1 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {step.arrow && (
          <IsoArrow
            key={`arrow-${stepIndex}`}
            from={tokenTop(step.arrow.from)}
            to={routeMid(step.arrow.to)}
            color={step.arrow.from === 'matcher' ? shades.macro.top : shades.stack.top}
            arc={1.5}
          />
        )}
      </AnimatePresence>
    </svg>
  )
}
