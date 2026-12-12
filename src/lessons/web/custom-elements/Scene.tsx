import { AnimatePresence, motion } from 'motion/react'
import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Callback, El, ElId, Step } from './steps'

/*
 * Floor plan (world units), 12 × 8.
 *
 *   registry pad     x 0.3..7.0,  y 0.3..2.1   customElements: the x-tag → XTag entry appears at define()
 *   document pad     x 0.3..7.0,  y 2.8..7.7   elements in the document (early on top, late below)
 *   class pad        x 7.6..11.7, y 0.3..3.7   XTag's four callbacks, one plate per row; the one running is lit
 *   outside pad      x 7.6..11.7, y 4.3..7.7   created or removed elements, not in any document
 *
 * Callback arrows start at the end of a callback plate nearer the element and land on the element's right face.
 */
const COLS = 12
const ROWS = 8
const EL = { w: 3.0, d: 1.2, h: 0.6 }
const CB = { w: 3.6, d: 0.6, h: 0.2 }

const CALLBACKS: Record<Callback, { x: number; y: number; label: string }> = {
  constructor: { x: 7.85, y: 0.5, label: 'constructor' },
  attr: { x: 7.85, y: 1.3, label: 'attributeChanged' },
  connected: { x: 7.85, y: 2.1, label: 'connected' },
  disconnected: { x: 7.85, y: 2.9, label: 'disconnected' },
}
const SLOT: Record<ElId, Record<El['where'], { x: number; y: number }>> = {
  early: { doc: { x: 0.8, y: 3.4 }, out: { x: 8.1, y: 6.2 } },
  late: { doc: { x: 0.8, y: 5.6 }, out: { x: 8.1, y: 4.7 } },
}

export function Scene({ step }: { step: Step }) {
  const { defined, els, fired, target, ignored, focus } = step
  const ids = (Object.keys(els) as ElId[]).sort((a, b) => {
    const pa = SLOT[a][els[a]!.where]
    const pb = SLOT[b][els[b]!.where]
    return pa.x + pa.y - (pb.x + pb.y)
  })
  const tone = (id: ElId, el: El): ShadeName =>
    id === target || id === focus ? 'stack' : el.upgraded ? 'macro' : 'neutral'

  const targetEl = target && els[target]
  const at = targetEl && target ? SLOT[target][targetEl.where] : undefined
  const cb = fired ? CALLBACKS[fired] : undefined
  const arrowTo = at && { x: at.x + EL.w, y: at.y + EL.d / 2, z: EL.h / 2 }
  const arrowFrom = cb && arrowTo && { x: arrowTo.x < cb.x ? cb.x : cb.x + CB.w, y: cb.y + CB.d / 2, z: CB.h }
  const early = els.early && SLOT.early[els.early.where]

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`x-tag ${defined ? 'is defined' : 'is not defined yet'}.${fired && target ? ` ${fired} runs on ${target}.` : ''}`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={0.3} w={6.7} d={1.8} tone="neutral" label="customElements" active={defined} />
      <IsoPad x={7.6} y={0.3} w={4.1} d={3.4} tone="macro" label="class XTag" active={!!fired} />
      <IsoPad x={0.3} y={2.8} w={6.7} d={4.9} tone="neutral" label="document" />
      <IsoPad x={7.6} y={4.3} w={4.1} d={3.4} tone="neutral" label="not connected" />

      <AnimatePresence>
        {defined && (
          <IsoBlock key="reg" at={{ x: 0.6, y: 0.75, z: 0 }} w={4.6} d={0.8} h={0.3} tone="micro" label="x-tag → XTag" labelOn="top" />
        )}
      </AnimatePresence>

      {(Object.keys(CALLBACKS) as Callback[]).map((c) => {
        const p = CALLBACKS[c]
        return (
          <IsoBlock
            key={`cb-${c}`}
            at={{ x: p.x, y: p.y, z: 0 }}
            w={CB.w}
            d={CB.d}
            h={CB.h}
            tone={c === fired ? 'stack' : 'macro'}
            label={p.label}
            labelOn="top"
            active={c === fired}
          />
        )
      })}

      <AnimatePresence>
        {ids.map((id) => {
          const el = els[id]!
          const p = SLOT[id][el.where]
          return (
            <IsoBlock
              key={`el-${id}`}
              at={{ x: p.x, y: p.y, z: 0 }}
              w={EL.w}
              d={EL.d}
              h={EL.h}
              tone={tone(id, el)}
              label={el.label}
              active={id === target || id === focus}
            />
          )
        })}
      </AnimatePresence>

      {ignored && early && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <IsoRing cx={early.x + EL.w + 0.5} cy={early.y + EL.d / 2} r={0.35} spinning={false} tone="alert" label="title" />
        </motion.g>
      )}

      <AnimatePresence>
        {arrowFrom && arrowTo && (
          <IsoArrow key={`arrow-${fired}-${target}`} from={arrowFrom} to={{ ...arrowTo, x: arrowTo.x + 0.05 }} color={shades.stack.left} arc={1.2} />
        )}
      </AnimatePresence>
    </svg>
  )
}
