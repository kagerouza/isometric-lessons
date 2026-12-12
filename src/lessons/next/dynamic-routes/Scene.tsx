import { AnimatePresence } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type Point3, type ShadeName } from '../../../iso'
import type { PlateState, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Build on the back row, the request path on the front row.
 *
 *   next build pad   x 0.2..5.8,  y 0.2..2.8   generateStaticParams block (0.4, 0.5) w 5.2
 *                                              dynamicParams=false plate (0.4, 1.9) w 5.2
 *   render pad       x 6.2..11.8, y 0.2..2.8   Post block (6.6, 0.6) w 4.8
 *   route cache      x 0.2..11.8, y 3.4..5.4   one plate per path, x 0.5 + i·3.8, y 3.75, w 3.4
 *   request row      x 0.2..11.8, y 6.2..8.6   request block (0.5, 6.7) w 5 · response block (6.5, 6.7) w 5
 */
const COLS = 12
const ROWS = 9

const BUILD = { x: 0.2, y: 0.2, w: 5.6, d: 2.6 }
const RENDER = { x: 6.2, y: 0.2, w: 5.6, d: 2.6 }
const SHELF = { x: 0.2, y: 3.4, w: 11.6, d: 2 }
const REQ = { x: 0.2, y: 6.2, w: 11.6, d: 2.4 }

const GSP = { x: 0.4, y: 0.5, w: 5.2, d: 1.2, h: 0.5 }
const POST = { x: 6.6, y: 0.6, w: 4.8, d: 1.4, h: 0.8 }
const PLATE = { y: 3.75, w: 3.4, d: 1.3, h: 0.25 }
const SLOT: Record<string, number> = { hello: 0, world: 1, third: 2 }
const plateX = (slug: string) => 0.5 + SLOT[slug] * 3.8
const REQ_BLOCK = { x: 0.5, y: 6.7, w: 5, d: 1.3, h: 0.5 }
const RES_BLOCK = { x: 6.5, y: 6.7, w: 5, d: 1.3, h: 0.5 }

const plateTone: Record<PlateState, ShadeName> = { cached: 'macro', rendering: 'stack', hit: 'micro' }

const topOf = (b: { x: number; y: number; w: number; d: number; h: number }): Point3 => ({
  x: b.x + b.w / 2,
  y: b.y + b.d / 2,
  z: b.h,
})

export function Scene({ step, stepIndex }: { step: Step; stepIndex: number }) {
  const { gsp, render, plates, req, arrow } = step
  const target = req ? plates.find((p) => p.slug === req.path.split('/').pop()) : undefined
  const targetTop: Point3 | undefined = target
    ? { x: plateX(target.slug) + PLATE.w / 2, y: PLATE.y + PLATE.d / 2, z: PLATE.h }
    : undefined
  const resLabel = req ? (req.result === '404' ? '404 Not Found' : `200 · ${req.result}`) : ''

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Dynamic route /posts/[slug]. generateStaticParams ${gsp}. ${
        render ? `Post rendering ${render.label} at ${render.at}. ` : ''
      }Cached pages: ${plates.map((p) => `/posts/${p.slug} ${p.state}`).join(', ') || 'none'}. ${
        req ? `Request ${req.path}: ${resLabel}.` : ''
      } dynamicParams ${step.dynamicParams}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...BUILD} tone="neutral" label="next build" active={gsp === 'run' || render?.at === 'build'} />
      <IsoPad {...RENDER} tone="stack" label="render" active={!!render} />
      <IsoPad {...SHELF} tone="macro" label="route cache" active={plates.length > 0} />
      <IsoPad {...REQ} tone="webapi" label={step.restarted ? 'request (after restart)' : 'request'} active={!!req} />

      <IsoBlock
        key="build-gsp"
        at={GSP}
        w={GSP.w}
        d={GSP.d}
        h={GSP.h}
        tone={gsp === 'run' ? 'stack' : gsp === 'done' ? 'macro' : 'neutral'}
        label="generateStaticParams"
        active={gsp === 'run'}
      />
      <AnimatePresence>
        {!step.dynamicParams && (
          <IsoBlock
            key="build-flag"
            at={{ x: 0.4, y: 1.95, z: 0 }}
            w={5.2}
            d={0.65}
            h={0.15}
            tone="webapi"
            label="dynamicParams = false"
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>

      <IsoBlock
        key="render-post"
        at={POST}
        w={POST.w}
        d={POST.d}
        h={POST.h}
        tone={render ? 'stack' : 'neutral'}
        label={render ? render.label : 'Post'}
        active={!!render}
      />

      <AnimatePresence>
        {plates.map((p) => (
          <IsoBlock
            key={`shelf-${p.slug}`}
            at={{ x: plateX(p.slug), y: PLATE.y, z: 0 }}
            w={PLATE.w}
            d={PLATE.d}
            h={PLATE.h}
            tone={plateTone[p.state]}
            label={`/posts/${p.slug}`}
            labelOn="top"
            active={p.state !== 'cached'}
            enterFrom={{ x: 0, y: -2.5, z: 1.5 }}
            exitTo={{ x: 0, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {req && (
          <IsoBlock
            key={`req-${req.path}`}
            at={REQ_BLOCK}
            w={REQ_BLOCK.w}
            d={REQ_BLOCK.d}
            h={REQ_BLOCK.h}
            tone="webapi"
            label={`GET ${req.path}`}
            enterFrom={{ x: -2, y: 0, z: 1 }}
          />
        )}
        {req && (
          <IsoBlock
            key={`res-${stepIndex}`}
            at={RES_BLOCK}
            w={RES_BLOCK.w}
            d={RES_BLOCK.d}
            h={RES_BLOCK.h}
            tone={req.result === '404' ? 'neutral' : 'micro'}
            label={resLabel}
            enterFrom={{ x: 0, y: 0, z: 1.5 }}
          />
        )}
      </AnimatePresence>
      {req?.result === '404' && (
        <IsoRing cx={RES_BLOCK.x + RES_BLOCK.w / 2} cy={RES_BLOCK.y + RES_BLOCK.d / 2} r={1.4} spinning tone="alert" />
      )}

      <AnimatePresence>
        {arrow === 'build' &&
          plates.map((p) => (
            <IsoArrow
              key={`arrow-build-${p.slug}-${stepIndex}`}
              from={topOf(POST)}
              to={{ x: plateX(p.slug) + PLATE.w / 2, y: PLATE.y + PLATE.d / 2, z: PLATE.h }}
              color={shades.stack.top}
            />
          ))}
        {arrow === 'hit' && targetTop && (
          <IsoArrow key={`arrow-hit-${stepIndex}`} from={targetTop} to={topOf(RES_BLOCK)} color={shades.micro.top} />
        )}
        {arrow === 'miss' && (
          <IsoArrow key={`arrow-miss-${stepIndex}`} from={topOf(REQ_BLOCK)} to={topOf(POST)} color={shades.webapi.top} arc={2.5} />
        )}
      </AnimatePresence>
    </svg>
  )
}
