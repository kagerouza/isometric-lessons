import { IsoArrow, IsoBlock, IsoGrid, IsoPad, shades, viewBoxFor } from '../../../iso'
import type { StageId, Step } from './steps'

/*
 * Floor plan (world units), 11 × 7.
 *
 *   pipeline     y 0.4..1.8 (back row)   five stage pads, w 2.0, 0.1 apart, x 0.4..10.8:
 *                parse 0.4 · style 2.5 · layout 4.6 · paint 6.7 · composite 8.8
 *                a stage that runs rises (h 0.3 → 0.6); it is on the back row so it never hides a label
 *   page         x 0.4..10.8, y 2.6..6.0  the viewport seen from above; label in front at y ≈ 6.55
 *     .box       x 1.0 (+1.25 for 50 px of transform), y 3.0, d 2.4; 1 unit = 40 px, so 100 px = 2.5 units
 *
 * Small arrows between the pads show the order a change flows through the stages.
 */
const COLS = 11
const ROWS = 7
const ORDER: StageId[] = ['parse', 'style', 'layout', 'paint', 'composite']
const STAGE_W = 2
const GAP = 0.1
const stageX = (i: number) => 0.4 + i * (STAGE_W + GAP)
const PX = 1 / 40

export function Scene({ step }: { step: Step }) {
  const { stages, box } = step
  const ran = (id: StageId) => stages[id] !== 'neutral' && stages[id] !== 'micro'

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.4)}
      className="h-auto w-full"
      role="img"
      aria-label={`Pipeline: ${ORDER.map((id) => `${id} ${ran(id) ? 'runs' : stages[id] === 'micro' ? 'skipped' : 'idle'}`).join(
        ', ',
      )}. ${box.label}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />

      {ORDER.slice(0, -1).map((id, i) => (
        <IsoArrow
          key={`flow-${id}`}
          from={{ x: stageX(i) + STAGE_W - 0.3, y: 0.15, z: 0.7 }}
          to={{ x: stageX(i + 1) + 0.3, y: 0.15, z: 0.7 }}
          color={shades.neutral.edge}
          arc={0.4}
        />
      ))}

      {ORDER.map((id, i) => (
        <IsoBlock
          key={`stage-${id}`}
          at={{ x: stageX(i), y: 0.4, z: 0 }}
          w={STAGE_W}
          d={1.4}
          h={ran(id) ? 0.6 : 0.3}
          tone={stages[id]}
          label={id}
          labelOn="top"
          active={stages[id] === 'stack'}
        />
      ))}

      <IsoPad x={0.4} y={2.6} w={10.4} d={3.4} tone="neutral" label="page · 800 × 600" />
      <IsoBlock
        key="page-box"
        at={{ x: 1 + box.dx * PX, y: 3, z: 0 }}
        w={box.w * PX}
        d={2.4}
        h={0.14}
        tone={box.tone}
        label={box.label}
        labelOn="top"
        active={box.tone === 'stack'}
      />
    </svg>
  )
}
