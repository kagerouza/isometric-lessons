import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with React Native 0.80's real JavaScript under Jest (`node scripts/check-rn-lesson.mjs src/lessons/rn/ota-updates`).
 * TurboModuleRegistry and its error are React Native's own; a binary's native modules are modelled by adding them to the
 * test setup's NativeModules, and the OTA service (EAS Update, CodePush…) is modelled in a few lines. Output identical
 * over three runs.
 */
export const code = `import { NativeModules, TurboModuleRegistry }
  from 'react-native'

// Two binaries in the stores. 1.1 added a native
// barcode scanner; many phones still run 1.0.
const binaries = { '1.0': [], '1.1': ['Scanner'] }
// Launch a phone: its binary decides which native
// modules exist. A JS update can't change that.
function launch(phone) {
  delete NativeModules.Scanner
  if (binaries[phone.binary].includes('Scanner')) {
    NativeModules.Scanner = { scan: () => 'EAN 42' }
  }
  try {
    console.log(phone.name, '·', phone.bundle())
  } catch (e) {
    const why = e.message.split('): ')[1]
    console.log(phone.name, '· crash:',
      why.split('.')[0])
  }
}

// JS bundle 1.0 and 1.1, as published updates.
const js10 = { runtime: '1.0', run: () => 'list' }
const js11 = {
  runtime: '1.1',
  run: () => TurboModuleRegistry
    .getEnforcing('Scanner').scan(),
}

// The OTA service, modelled: each phone asks
// for the newest update, then launches with it.
function update(phones, sameRuntime) {
  for (const phone of phones) {
    const ok = !sameRuntime ||
      js11.runtime === phone.binary
    if (ok) phone.bundle = js11.run
    launch(phone)
  }
}

const phones = () => [
  { name: 'phone A, binary 1.0', binary: '1.0' },
  { name: 'phone B, binary 1.1', binary: '1.1' },
].map((p) => ({ ...p, bundle: js10.run }))

console.log('--- js 1.1 to every phone')
update(phones(), false)
console.log('--- js 1.1 to runtime 1.1 only')
update(phones(), true)`

/** One plate in the scene. */
export interface Plate {
  id: string
  label: string
  /** run: running now, the update in flight · held: installed, at rest · ok: works, the fix · lost: a crash, a bad rollout · off: not there */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "--- js 1.1 to every phone",
  "phone A, binary 1.0 · crash: 'Scanner' could not be found",
  "phone B, binary 1.1 · EAN 42",
  "--- js 1.1 to runtime 1.1 only",
  "phone A, binary 1.0 · list",
  "phone B, binary 1.1 · EAN 42",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const phoneA = (state: Plate['state'] = 'held') => p('a', 'A: binary 1.0', state)
const phoneB = (state: Plate['state'] = 'held') => p('b', 'B: binary 1.1', state)
const js11 = (state: Plate['state'] = 'held') => p('js11', 'js 1.1', state)
const ruleAll = p('rule', 'to every phone', 'lost')
const ruleRuntime = p('rule', 'runtime 1.1', 'ok')
const resA = (label: string, state: Plate['state']) => p('ra', label, state)
const resB = (label: string, state: Plate['state']) => p('rb', label, state)

export const steps: Step[] = [
  {
    title: 'Two binaries in the wild',
    caption:
      'Version 1.1 of the app added a native barcode scanner, so it went through the stores as a new binary. Many phones still run 1.0: people update apps late, or never.',
    line: 6,
    left: [phoneA(), phoneB()],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'The binary decides the native modules',
    caption:
      'Native code is compiled into the binary. On launch, phone A has no Scanner module and phone B has one. A JavaScript update cannot add native code.',
    line: 11,
    left: [phoneA('run'), phoneB('run')],
    mid: [],
    right: [resA('A: no Scanner', 'held'), resB('B: Scanner', 'held')],
    out: [],
  },
  {
    title: 'JS 1.1 needs the scanner',
    caption:
      'The 1.1 JavaScript asks for the module with TurboModuleRegistry.getEnforcing, which throws if the binary doesn’t have it. That JS was written for binary 1.1.',
    line: 28,
    left: [phoneA(), phoneB()],
    mid: [js11('run')],
    right: [resA('A: no Scanner', 'held'), resB('B: Scanner', 'held')],
    out: [],
  },
  {
    title: 'An OTA update to every phone',
    caption:
      'An over-the-air service (EAS Update, CodePush) skips the store: each phone downloads the newest bundle and runs it on the next launch. Here, every phone gets JS 1.1.',
    line: 37,
    left: [phoneA('run'), phoneB('run')],
    mid: [js11('run'), ruleAll],
    right: [],
    out: upTo(1),
  },
  {
    title: 'Phone A crashes',
    caption:
      'Binary 1.0 runs JavaScript written for 1.1. getEnforcing finds no Scanner and throws React Native’s own error: the module could not be found. In a real app, at launch, that’s a crash.',
    line: 48,
    left: [phoneA('run'), phoneB()],
    mid: [js11(), ruleAll],
    right: [resA('A: crash', 'lost')],
    out: upTo(2),
  },
  {
    title: 'Phone B is fine',
    caption: 'Binary 1.1 has the module, and the scan works. Testing on your own up-to-date phone shows only this line.',
    line: 48,
    left: [phoneA(), phoneB('run')],
    mid: [js11(), ruleAll],
    right: [resA('A: crash', 'lost'), resB('B: EAN 42', 'ok')],
    out: upTo(3),
  },
  {
    title: 'Match the runtime',
    caption:
      'The fix is a runtime version: each update says which native runtime it was built for, and a phone only takes updates for its own. Expo calls it runtimeVersion.',
    line: 36,
    left: [phoneA(), phoneB()],
    mid: [js11('run'), ruleRuntime],
    right: [],
    out: upTo(4),
  },
  {
    title: 'Phone A keeps its JS',
    caption:
      'Phone A is on runtime 1.0, so it skips the update and keeps running JS 1.0. It gets the scanner when it installs binary 1.1 from the store.',
    line: 50,
    left: [phoneA('run'), phoneB()],
    mid: [js11(), ruleRuntime],
    right: [resA('A: list', 'ok')],
    out: upTo(5),
  },
  {
    title: 'Phone B updates',
    caption: 'Phone B matches, takes JS 1.1 and scans. Same update, no crash.',
    line: 50,
    left: [phoneA(), phoneB('run')],
    mid: [js11(), ruleRuntime],
    right: [resA('A: list', 'ok'), resB('B: EAN 42', 'ok')],
    out: upTo(6),
  },
  {
    title: 'The runtime must change with native code',
    caption:
      'The check is only as good as the label. Any native change (a module, a permission, an SDK upgrade) needs a new runtime version; Expo’s fingerprint policy computes it from the native files.',
    line: 26,
    left: [phoneA(), phoneB()],
    mid: [js11(), ruleRuntime],
    right: [resA('A: list', 'ok'), resB('B: EAN 42', 'ok')],
    out: upTo(6),
  },
]
