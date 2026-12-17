import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-rn-lesson.mjs src/lessons/rn/new-architecture`. The bridge and JSI are modelled in the
 * sample (there is no native side under Jest): the bridge as a JSON message answered on a later task, JSI as a plain
 * synchronous call. TurboModuleRegistry.get / getEnforcing are React Native 0.89's real functions with its test setup,
 * which has no module called Payments. Output copied verbatim; identical over three runs.
 */
export const code = `import { TurboModuleRegistry } from 'react-native'

// Native code, the same in both models.
const native = { getWidth: () => 390 }

// Model 1: the old bridge. A call becomes a JSON
// message in a queue; the answer comes back later
// as another message.
const queue = []
const bridge = {
  call(method, args, reply) {
    queue.push(JSON.stringify({ method, args }))
    const answer = native[method](...args)
    setTimeout(() => reply(answer), 0)
  },
}
let width
bridge.call('getWidth', [], (w) => (width = w))
console.log('bridge: queued', queue.length)
console.log('bridge: width now =', width)
await new Promise((r) => setTimeout(r, 5))
console.log('bridge: width later =', width)

// Model 2: JSI. Native code is exposed as a host
// object, so JS calls it and gets the answer now.
const jsi = { getWidth: () => native.getWidth() }
console.log('jsi: width now =', jsi.getWidth())

// Real: how React Native looks a module up.
const registry = TurboModuleRegistry
console.log('get:', registry.get('Payments'))
try {
  registry.getEnforcing('Payments')
} catch (err) {
  const first = err.message.split('. ')[0]
  console.log('enforcing:', first)
}`

/** One plate in the scene. */
export interface Plate {
  id: string
  label: string
  /** run: running now, in flight · held: at rest · ok: skipped, reused, done, the fix · lost: blocked, wasted, refused · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  'bridge: queued 1',
  'bridge: width now = undefined',
  'bridge: width later = 390',
  'jsi: width now = 390',
  'get: null',
  "enforcing: TurboModuleRegistry.getEnforcing(...): 'Payments' could not be found",
]
const upTo = (n: number) => OUT.slice(0, n)
const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const mod = (state: Plate['state'] = 'held') => p('mod', 'getWidth()', state)

export const steps: Step[] = [
  {
    title: 'Native code',
    caption:
      'Somewhere in the app there is native code (Swift, Kotlin, C++) that knows the screen width. JavaScript can’t call it directly; something has to carry the call across.',
    line: 4,
    left: [],
    mid: [],
    right: [mod()],
    out: [],
  },
  {
    title: 'The old bridge: a message',
    caption:
      'The old architecture turned every call into a JSON message, put it in a queue and sent the queue across in batches. JS never touched native objects.',
    line: 12,
    left: [p('call', 'getWidth()', 'run')],
    mid: [p('msg', 'JSON message', 'run')],
    right: [mod()],
    out: upTo(1),
  },
  {
    title: 'The call returns empty',
    caption:
      'The call returns straight away, before native code has run. On the next line width is still undefined: the answer can only come back as another message, later.',
    line: 20,
    left: [p('w', 'width: ?', 'lost')],
    mid: [p('msg', 'JSON message', 'held')],
    right: [mod('run')],
    out: upTo(2),
  },
  {
    title: 'The answer arrives later',
    caption:
      'The reply comes back on a later task and the callback sets width to 390. Every bridge call worked like this: async, serialised, in batches.',
    line: 22,
    left: [p('w', 'width: 390', 'ok')],
    mid: [p('reply', 'reply: 390', 'run')],
    right: [mod()],
    out: upTo(3),
  },
  {
    title: 'JSI: just a call',
    caption:
      'The New Architecture uses JSI: native code is exposed to the JS engine as a host object. JS calls a function and gets the answer on the same line. No JSON, no queue.',
    line: 27,
    left: [p('w', 'width: 390', 'ok')],
    mid: [p('host', 'host object', 'ok')],
    right: [mod('ok')],
    out: upTo(4),
  },
  {
    title: 'Looking a module up',
    caption:
      'TurboModules are native modules reached through JSI. TurboModuleRegistry.get returns the module, or null when the app has no module by that name.',
    line: 31,
    left: [p('get', 'get → null', 'lost')],
    mid: [p('reg', 'registry', 'held')],
    right: [p('pay', 'Payments: none', 'lost')],
    out: upTo(5),
  },
  {
    title: 'getEnforcing throws',
    caption:
      'getEnforcing throws instead, with the module’s name in the message. Use it for modules the app can’t run without, so a missing one fails loudly at load time.',
    line: 36,
    left: [p('threw', 'threw at load', 'ok')],
    mid: [p('reg', 'registry', 'held')],
    right: [p('pay', 'Payments: none', 'lost')],
    out: upTo(6),
  },
  {
    title: 'What changed',
    caption:
      'Same native code, two ways across. The bridge cost a serialise, a queue and a wait on every call; JSI costs a function call. React Native 0.89 uses the New Architecture by default.',
    line: 26,
    left: [p('w', 'width: 390', 'ok')],
    mid: [p('host', 'host object', 'ok')],
    right: [mod('ok')],
    out: upTo(6),
  },
]
