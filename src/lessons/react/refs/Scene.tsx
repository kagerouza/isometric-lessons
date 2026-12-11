import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoLink, IsoPad, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { AppState, DomId, RefId, RefState, Step } from './steps'

/*
 * Floor plan (world units). Three pads in a row along +x, so the ref box for `input` sits right
 * next to the DOM node it points at:
 *
 *   component pad  x 0..3.4,   y 0..4.4   App (y 0.4) and its useState slot (y 2.4)
 *   refs pad       x 4..7.4,   y 0..4.4   clicks (y 0.4) and input (y 2.4)
 *   DOM pad        x 8..11.4,  y 0..5.2   four thin plates, one per node, y 0.3 + 1.2·i
 */
const COLS = 11.6
const ROWS = 6.2
const PADS = {
  component: { x: 0, y: 0, w: 3.4, d: 4.4 },
  refs: { x: 4, y: 0, w: 3.4, d: 4.4 },
  dom: { x: 8, y: 0, w: 3.4, d: 5.2 },
}
const BLOCK = { w: 3, d: 1.4, h: 0.7 }
const SLOT = { w: 3, d: 1.4, h: 0.45 }
const PLATE = { w: 3, d: 1, h: 0.25 }

const APP_AT = { x: 0.2, y: 0.4, z: 0 }
const STATE_AT = { x: 0.2, y: 2.4, z: 0 }
const REF_AT: Record<RefId, { x: number; y: number; z: number }> = {
  clicks: { x: 4.2, y: 0.4, z: 0 },
  input: { x: 4.2, y: 2.4, z: 0 },
}
const DOM_ORDER: DomId[] = ['input', 'count', 'show', 'p']
const domAt = (id: DomId) => ({ x: 8.2, y: 0.3 + 1.2 * DOM_ORDER.indexOf(id), z: 0 })

const appTone: Record<AppState, ShadeName> = { idle: 'neutral', render: 'stack', done: 'macro', dirty: 'webapi' }
const refTone: Record<RefState, ShadeName> = { idle: 'neutral', focus: 'stack', reused: 'micro' }

export function Scene({ step }: { step: Step }) {
  const { app, state, refs, dom, attached } = step
  const refIds = (['clicks', 'input'] as RefId[]).filter((id) => refs[id])

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${app ? `${app.label}, ${app.state}` : 'Nothing rendered'}. State ${state?.label ?? 'none'}. Refs: ${
        refIds.map((id) => refs[id]!.label).join(', ') || 'none'
      }. DOM: ${dom.map((d) => d.text).join(', ') || 'empty'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad {...PADS.component} tone="neutral" label="component" active={!!app && app.state !== 'idle'} />
      <IsoPad {...PADS.refs} tone="neutral" label="refs" active={refIds.some((id) => refs[id]!.state !== 'idle')} />
      <IsoPad {...PADS.dom} tone="neutral" label="DOM" active={dom.some((d) => d.flash)} />

      {/* input.current → the <input> node, drawn before the blocks it joins. */}
      <AnimatePresence>
        {attached && (
          <IsoLink
            key="ref-link"
            from={{ x: REF_AT.input.x + 1.5, y: REF_AT.input.y + 0.7 }}
            to={{ x: domAt('input').x + 1.5, y: domAt('input').y + 0.5 }}
            color={refs.input?.state === 'focus' ? shades.stack.top : shades.neutral.edge}
            active={refs.input?.state === 'focus'}
            dashed
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {app && (
          <IsoBlock
            key="app"
            at={APP_AT}
            {...BLOCK}
            tone={appTone[app.state]}
            label={app.label}
            active={app.state === 'render' || app.state === 'dirty'}
          />
        )}
        {state && (
          <IsoBlock
            key="state"
            at={STATE_AT}
            {...SLOT}
            tone={state.queued ? 'webapi' : 'macro'}
            label={state.label}
            active={state.queued}
            enterFrom={{ x: 0, y: -2, z: 1 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {refIds.map((id) => (
          <IsoBlock
            key={`ref-${id}`}
            at={REF_AT[id]}
            {...BLOCK}
            tone={refTone[refs[id]!.state]}
            label={refs[id]!.label}
            active={refs[id]!.state === 'focus'}
            enterFrom={{ x: -4, y: 0, z: 1.5 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {dom.map((d) => (
          <IsoBlock
            key={`dom-${d.id}`}
            at={domAt(d.id)}
            {...PLATE}
            tone={d.flash ? 'stack' : 'neutral'}
            label={d.text}
            labelOn="top"
            active={d.flash}
            enterFrom={{ x: -3, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
