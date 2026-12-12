import { IsoArrow, IsoBlock, IsoGrid, IsoPad, IsoRing, shades, viewBoxFor, type ShadeName } from '../../../iso'
import type { Step } from './steps'

/*
 * Floor plan (world units), 11 × 8. The index pad on the left and the heap pad on the right sit nearly level
 * (x + y ≈ 8.4 and 9.6); the query's condition is an amber plate at the front between them, with an arrow to the
 * structure the plan reads.
 *
 *   index pad   x 0.3..4.3   y 4.6..7.6    index block (name) + key plate in front
 *   heap pad    x 5.4..10.4  y 0.2..3.2    4 page blocks standing for the table's pages
 *   condition   x 4.6..8.0   y 4.6..5.5
 */
const COLS = 11
const ROWS = 8
const PAGE_X = [5.7, 6.9, 8.1, 9.3]

export function Scene({ step }: { step: Step }) {
  const { cond, index, verdict } = step
  const used = verdict === 'used'
  const seq = verdict === 'mismatch' || verdict === 'cheaper'
  const indexTone: ShadeName = used ? 'micro' : seq ? 'neutral' : 'macro'
  const pageTone = (i: number): ShadeName => (seq ? 'webapi' : used && i === 0 ? 'micro' : 'neutral')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`${cond ? `Condition ${cond}. ` : ''}Index ${index.name} on ${index.key}: ${
        used
          ? 'used, Index Scan'
          : verdict === 'mismatch'
            ? 'cannot answer it, Seq Scan'
            : verdict === 'cheaper'
              ? 'usable but more expensive, Seq Scan'
              : 'idle'
      }.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={5.4} y={0.2} w={5} d={3} tone="neutral" label="heap users" active={seq || used} />
      {PAGE_X.map((x, i) => (
        <IsoBlock key={i} at={{ x, y: 0.9, z: 0 }} w={0.9} d={1.6} h={seq ? 0.6 : 0.35} tone={pageTone(i)} />
      ))}

      <IsoPad x={0.3} y={4.6} w={4} d={3} tone="macro" label="index" active={used} />
      <IsoBlock
        key={index.name}
        at={{ x: 0.6, y: 4.9, z: 0 }}
        w={3.4}
        d={1.2}
        h={0.6}
        tone={indexTone}
        label={index.name}
        active={used}
        enterFrom={{ x: 0, y: 0, z: 1.2 }}
      />
      <IsoBlock
        key={`key-${index.key}`}
        at={{ x: 0.6, y: 6.5, z: 0 }}
        w={3.4}
        d={0.8}
        h={0.2}
        tone={indexTone}
        label={index.key}
        labelOn="top"
      />
      {verdict === 'mismatch' && <IsoRing cx={2.3} cy={6.1} r={1.7} spinning={false} tone="alert" />}

      {cond && (
        <>
          <IsoBlock
            key={`cond-${cond}`}
            at={{ x: 4.6, y: 4.6, z: 0 }}
            w={3.4}
            d={0.9}
            h={0.2}
            tone="stack"
            label={cond}
            labelOn="top"
            active
            enterFrom={{ x: 0, y: 0, z: 1 }}
          />
          {(used || seq) && (
            <IsoArrow
              from={{ x: 4.7, y: 4.8, z: 0.2 }}
              to={used ? { x: 4.0, y: 5.3, z: 0.6 } : { x: 7.5, y: 2.6, z: 0.6 }}
              color={used ? shades.micro.top : shades.webapi.top}
              arc={used ? 1 : 1.6}
            />
          )}
        </>
      )}
    </svg>
  )
}
