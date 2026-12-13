import { AnimatePresence } from 'motion/react'
import { IsoBlock, IsoGrid, IsoPad, viewBoxFor, type ShadeName } from '../../../iso'
import type { File, Obj, Step } from './steps'

/*
 * Floor plan (world units), 12 × 9. Three pads step (+3.8, −2.6) so they read nearly level on screen: the working
 * folder on the left, the hash function in the middle, the object store on the right.
 *
 *   folder    x 0.3..3.5   y 5.4..8.4   one plate per file (name: content)
 *   SHA-1     x 4.1..7.7   y 2.8..7.0   what is hashed, back to front, then the name that comes out
 *   objects   x 8.1..11.7  y 0.2..4.6   one block per object in .git/objects, newest at the back
 */
const COLS = 12
const ROWS = 9
const DIR = { x: 0.3, y: 5.4 }
const SHA = { x: 4.1, y: 2.8 }
const OBJ = { x: 8.1, y: 0.2 }

const FILE: Record<File['state'], ShadeName> = { new: 'neutral', stored: 'micro', changed: 'webapi' }
const OBJECT: Record<Obj['state'], ShadeName> = { rest: 'macro', focus: 'stack' }
const toStore = { x: 3.8, y: -2.6, z: 0.6 }

export function Scene({ step }: { step: Step }) {
  const { files, hash, objects } = step
  return (
    <svg
      viewBox={viewBoxFor(COLS, ROWS, 2.2)}
      className="h-auto w-full"
      role="img"
      aria-label={`Folder: ${files.map((f) => `${f.label} (${f.state})`).join(', ') || 'empty'}. ${
        hash ? `Hashing ${hash.input.join(' + ')} ${hash.result ?? ''}. ` : ''
      }.git/objects: ${objects.map((o) => o.label).join(', ') || 'empty'}.`}
    >
      <IsoGrid cols={COLS} rows={ROWS} />
      <IsoPad x={DIR.x} y={DIR.y} w={3.2} d={3} tone="micro" label="folder" active={files.length > 0} />
      <IsoPad x={SHA.x} y={SHA.y} w={3.6} d={4.2} tone="stack" label="SHA-1" active={!!hash} />
      <IsoPad x={OBJ.x} y={OBJ.y} w={3.6} d={4.4} tone="macro" label=".git/objects" active={objects.length > 0} />

      {/* Back to front: the store, the hash, then the folder. */}
      <AnimatePresence mode="popLayout">
        {objects.map((o, i) => (
          <IsoBlock
            key={o.id}
            at={{ x: OBJ.x + 0.2, y: OBJ.y + 0.4 + i * 1.2, z: 0 }}
            w={3.2}
            d={0.9}
            h={0.6}
            tone={OBJECT[o.state]}
            label={o.label}
            labelOn="top"
            active={o.state === 'focus'}
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {hash?.input.map((p, i) => (
          <IsoBlock
            key={`in-${i}`}
            at={{ x: SHA.x + 0.2, y: SHA.y + 0.3 + i * 1.0, z: 0 }}
            w={3.2}
            d={0.8}
            h={0.3}
            tone="stack"
            label={p}
            labelOn="top"
            enterFrom={{ x: -3.8, y: 2.6, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
        {hash?.result && (
          <IsoBlock
            key={`out-${hash.result}`}
            at={{ x: SHA.x + 0.2, y: SHA.y + 3.1, z: 0 }}
            w={3.2}
            d={0.8}
            h={0.2}
            tone="macro"
            label={hash.result}
            labelOn="top"
            enterFrom={{ x: 0, y: -1, z: 0.6 }}
            exitTo={toStore}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {files.map((f, i) => (
          <IsoBlock
            key={f.id}
            at={{ x: DIR.x + 0.2, y: DIR.y + 0.4 + i * 1.2, z: 0 }}
            w={2.8}
            d={0.9}
            h={f.state === 'changed' ? 0.5 : 0.25}
            tone={FILE[f.state]}
            label={f.label}
            labelOn="top"
            active={f.state === 'changed'}
            enterFrom={{ x: 0, y: 1, z: 0.6 }}
            exitTo={{ x: 0, y: 0, z: 1 }}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
