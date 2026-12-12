import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, IsoRing, viewBoxFor, type ShadeName } from '../../../iso'
import { SKUS, type Step } from './steps'

/*
 * Floor plan (world units), 12 × 7. The 16 order lines keep their own slot (two rows of 8, by index), so a cut leaves
 * a visible hole instead of shuffling the rest. The check's result and the try counter are thin plates on the back
 * row, so nothing rises in front of a label.
 *
 *   check result   x 0.4 .. 6.8,  y 0.4 .. 1.6
 *   tries          x 7.2 .. 11.4, y 0.4 .. 1.6
 *   input          x 0.3 .. 11.6, y 2.4 .. 6.4   line i at x 0.5 + 1.4(i mod 8), y 2.6 (i < 8) or 4.4
 */
const COLS = 12
const ROWS = 7
const X = (i: number) => 0.5 + (i % 8) * 1.4
const Y = (i: number) => (i < 8 ? 2.6 : 4.4)

export function Scene({ step }: { step: Step }) {
  const { kept, trial = [], result, failing, tries, found } = step

  const tone = (i: number): ShadeName => {
    if (found) return 'webapi'
    if (trial.includes(i)) return 'stack'
    return 'macro'
  }

  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 1.6)}
      className="h-auto w-full"
      role="img"
      aria-label={`${kept.length} order lines left: ${kept.map((i) => SKUS[i]).join(', ')}.${
        trial.length ? ` This try leaves out ${trial.map((i) => SKUS[i]).join(', ')}.` : ''
      }${result ? ` Check: ${result}.` : ''} ${tries} tries so far.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={0.3} y={2.4} w={11.4} d={3.9} tone="neutral" label={`input · ${kept.length} lines`} />

      <AnimatePresence>
        {result && (
          <IsoBlock
            key={`result-${result}`}
            at={{ x: 0.4, y: 0.4, z: 0 }}
            w={6.4}
            d={1.2}
            h={0.3}
            tone={failing ? 'webapi' : 'micro'}
            label={result}
            labelOn="top"
            enterFrom={{ x: 0, y: 0, z: 0.8 }}
            exitTo={{ x: 0, y: 0, z: 0.8 }}
          />
        )}
      </AnimatePresence>
      <IsoBlock at={{ x: 7.2, y: 0.4, z: 0 }} w={4.2} d={1.2} h={0.3} tone="neutral" label={`tries: ${tries}`} labelOn="top" />

      {found && kept.map((i) => <IsoRing key={`ring-${i}`} cx={X(i) + 0.6} cy={Y(i) + 0.6} r={0.95} spinning={false} tone="alert" />)}

      <AnimatePresence>
        {kept.map((i) => (
          <IsoBlock
            key={`line-${i}`}
            at={{ x: X(i), y: Y(i), z: 0 }}
            w={1.2}
            d={1.2}
            h={0.45}
            tone={tone(i)}
            label={SKUS[i]}
            active={trial.includes(i)}
            enterFrom={{ x: 0, y: 0, z: 1 }}
            exitTo={{ x: 0, y: -1.5, z: 1.5 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
