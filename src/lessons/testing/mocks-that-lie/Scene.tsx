import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import { bugs, codeLabel, type Piece, type Result, type Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the code under
 * test on the left, the test being stepped through in the middle, the runner's report on the right.
 *
 *   code     x 0.3..3.5   y 5.4..8.4   its bugs as coral plates, the one this step is about raised
 *   test     x 4.1..7.7   y 2.8..7.0   the test's pieces, back to front, coloured by what happened to them
 *   runner   x 8.1..11.7  y 0.2..4.6   one plate per test (✔ on broken code is coral, a ✖ that caught the bug green)
 */
const COLS = 12
const ROWS = 9
const CODE = { x: 0.3, y: 5.4 }
const TEST = { x: 4.1, y: 2.8 }
const RUN = { x: 8.1, y: 0.2 }

const PIECE: Record<Piece['kind'], ShadeName> = {
  run: 'stack',
  double: 'macro',
  lie: 'webapi',
  never: 'neutral',
  caught: 'micro',
  ok: 'micro',
}
const RESULT: Record<Result['state'], ShadeName> = { none: 'neutral', false: 'webapi', caught: 'micro', ok: 'micro' }
const STATE: Record<Result['state'], string> = {
  none: 'not run',
  false: 'passed on broken code',
  caught: 'caught the bug',
  ok: 'passed, rightly',
}

export function Scene({ step }: { step: Step }) {
  const { bug, test, pieces, results } = step
  const resY = (i: number) => RUN.y + 0.3 + i * 1.0
  const pieceY = (i: number) => TEST.y + 0.3 + i * 1.0
  const bad = pieces.findIndex((p) => p.kind === 'lie' || p.kind === 'never')

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`${test ? `Test: ${test}. ` : ''}${pieces.map((p) => `${p.label} (${p.kind})`).join(', ')}${
        pieces.length ? '. ' : ''
      }Report: ${results.map((r) => `${r.label}, ${STATE[r.state]}`).join('; ')}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={CODE.x} y={CODE.y} w={3.2} d={3} tone="webapi" label={codeLabel} active={!!bug} />
      <IsoPad
        x={TEST.x}
        y={TEST.y}
        w={3.6}
        d={4.2}
        tone="stack"
        label={test ? `test: ${test}` : 'test'}
        active={!!test}
      />
      <IsoPad x={RUN.x} y={RUN.y} w={3.6} d={4.4} tone="micro" label="runner" active />

      {/* Back to front: the report, the test, then the code. Alert rings first, under the plates. */}
      {results.map((r, i) =>
        r.state === 'false' ? (
          <IsoRing key={`ring-${r.id}`} cx={RUN.x + 1.8} cy={resY(i) + 0.4} r={0.9} spinning={false} tone="alert" />
        ) : null,
      )}
      {results.map((r, i) => (
        <IsoBlock
          key={r.id}
          at={{ x: RUN.x + 0.2, y: resY(i), z: 0 }}
          w={3.2}
          d={0.8}
          h={r.state === 'none' ? 0.12 : 0.3}
          tone={RESULT[r.state]}
          label={r.label}
          labelOn="top"
        />
      ))}

      {bad >= 0 && <IsoRing cx={TEST.x + 1.8} cy={pieceY(bad) + 0.4} r={1.0} spinning={false} tone="alert" />}
      <AnimatePresence mode="popLayout">
        {pieces.map((p, i) => (
          <IsoBlock
            key={p.id}
            at={{ x: TEST.x + 0.2, y: pieceY(i), z: 0 }}
            w={3.2}
            d={0.8}
            h={p.kind === 'never' ? 0.1 : 0.3}
            tone={PIECE[p.kind]}
            label={p.label}
            labelOn="top"
            active={p.kind === 'run'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      {bugs.map((b, i) => (
        <IsoBlock
          key={b.id}
          at={{ x: CODE.x + 0.2, y: CODE.y + 0.4 + i * 1.2, z: 0 }}
          w={2.8}
          d={0.9}
          h={bug === b.id ? 0.5 : 0.2}
          tone="webapi"
          label={b.label}
          labelOn="top"
          active={bug === b.id}
        />
      ))}
    </svg>
  )
}
