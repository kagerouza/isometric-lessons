import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with React Native 0.80's real JavaScript under Jest (`node scripts/check-rn-lesson.mjs
 * src/lessons/rn/native-driver`): Animated, its timing curve and its native-driver code path are real;
 * NativeAnimatedModule is React Native's Jest mock (jest.fn spies), so the sample counts the calls JS makes into it.
 * There is no UI thread and no screen. The frame clock is a 16 ms timer (requestAnimationFrame), and a busy JS thread
 * is modelled by moving the clock forward without running any timer (jest.setSystemTime). The values are animated on
 * their own, not attached to a view: in this setup attaching a native-driven value to a view loads React Native's
 * bundled renderer, which is built for React 19.1 and refuses to run with 19.3. Output copied verbatim; identical
 * over three runs.
 */
export const code = `import { Animated, NativeModules } from
  'react-native'
import { act } from '@testing-library/react-native'

jest.useFakeTimers()
// The screen's frame clock: 60 Hz, one callback
// every 16 ms. Each JS frame is counted.
let jsFrames = 0
global.requestAnimationFrame = (cb) =>
  setTimeout(() => {
    jsFrames++
    cb(Date.now())
  }, 16)
const native = NativeModules.NativeAnimatedModule
const wait = (ms) =>
  act(async () => jest.advanceTimersByTime(ms))
// JS is busy (a big setState, JSON.parse...):
// time passes and no timer or frame runs.
const blockJS = (ms) =>
  jest.setSystemTime(Date.now() + ms)

async function fadeIn(useNativeDriver) {
  console.log('--- useNativeDriver:',
    useNativeDriver)
  jsFrames = 0
  jest.clearAllMocks()
  const opacity = new Animated.Value(0)
  Animated.timing(opacity, {
    toValue: 1, duration: 300, useNativeDriver,
  }).start()
  const sent = native.startAnimatingNode.mock.calls
  if (sent.length) {
    const { frames } = sent[0][2]
    console.log('sent to native once:',
      frames.length, 'frames')
  }
  await wait(48)
  const before = opacity.__getValue().toFixed(2)
  blockJS(200)
  await wait(16)
  const after = opacity.__getValue().toFixed(2)
  console.log('JS value across the block:',
    before, '->', after)
  await wait(400)
  console.log('JS frames:', jsFrames)
}

await fadeIn(false)
await fadeIn(true)`

/** One plate in the scene: something on the JS thread, in Animated, or on the UI thread. */
export interface Plate {
  id: string
  label: string
  /** run: running now · held: a value at rest · ok: off the JS thread, drawn, the fix · lost: blocked, dropped · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  js: Plate[]
  driver: Plate[]
  ui: Plate[]
}

const OUT = [
  "--- useNativeDriver: false",
  "JS value across the block: 0.07 -> 0.96",
  "JS frames: 7",
  "--- useNativeDriver: true",
  "sent to native once: 19 frames",
  "JS value across the block: 0.00 -> 0.00",
  "JS frames: 0",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const frames = (n: number, state: Plate['state'] = 'held') => p('frames', `frames: ${n}`, state)
const value = (v: string, state: Plate['state'] = 'run') => p('value', `opacity: ${v}`, state)
const busy = p('busy', 'busy: 200 ms', 'lost')
const timing = p('timing', 'timing 300 ms', 'held')
const jsDriver = (state: Plate['state'] = 'held') => [timing, p('drv', 'JS driver', state)]
const nativeDriver = (sent: Plate['state']) => [timing, p('drv', 'native driver', 'ok'), p('sent', '19 frames sent', sent)]

export const steps: Step[] = [
  {
    title: 'A frame clock',
    caption:
      'A phone asks for a new frame every 16 ms. Here a 16 ms timer stands in for it, and jsFrames counts every frame callback that runs on the JS thread.',
    line: 9,
    js: [frames(0)],
    driver: [],
    ui: [],
    out: [],
  },
  {
    title: 'A busy JS thread',
    caption:
      'While JS runs a big setState or parses a large response, no timer and no frame callback can run. blockJS models that: the clock moves 200 ms, nothing else happens.',
    line: 19,
    js: [frames(0), busy],
    driver: [],
    ui: [],
    out: [],
  },
  {
    title: 'The JS driver',
    caption:
      'Without useNativeDriver, Animated computes the value in JavaScript on every frame and sends the new opacity to the view. Every frame needs the JS thread.',
    line: 28,
    js: [value('0'), frames(0)],
    driver: jsDriver('run'),
    ui: [],
    out: upTo(1),
  },
  {
    title: 'Three frames in',
    caption:
      'After 48 ms JS has run three frames and the opacity is 0.07. So far each frame reached the screen on time.',
    line: 37,
    js: [value('0.07'), frames(3, 'run')],
    driver: jsDriver(),
    ui: [p('f-a', 'frames 1-3', 'ok')],
    out: upTo(1),
  },
  {
    title: 'The block: a jump',
    caption:
      'JS is busy for 200 ms, so about 12 frames get no new value. When JS is free, the next frame computes where the curve should be by now: 0.07 jumps to 0.96.',
    line: 39,
    js: [value('0.96'), busy, frames(4, 'run')],
    driver: jsDriver(),
    ui: [p('f-a', 'frames 1-3', 'ok'), p('drop', '12 dropped', 'lost'), p('f-b', 'jump to 0.96', 'run')],
    out: upTo(2),
  },
  {
    title: '7 frames for 300 ms',
    caption:
      'A 300 ms fade at 60 Hz is about 19 frames. JS drew 7. On a phone that is a visible stutter, and it happens whenever JS is busy during an animation.',
    line: 45,
    js: [value('1', 'held'), frames(7)],
    driver: jsDriver(),
    ui: [p('f-a', 'frames 1-3', 'ok'), p('drop', '12 dropped', 'lost'), p('f-b', 'frames 4-7', 'ok')],
    out: upTo(3),
  },
  {
    title: 'The native driver: sent once',
    caption:
      'With useNativeDriver: true, Animated computes the whole curve up front and sends it to native in one call: 19 frames. From here the UI thread plays them.',
    line: 34,
    js: [value('0', 'held'), frames(0)],
    driver: nativeDriver('run'),
    ui: [p('n', 'frames 1-19', 'run')],
    out: upTo(5),
  },
  {
    title: 'The block changes nothing',
    caption:
      'JS is busy for the same 200 ms. JS’s own copy of opacity stays 0.00: native owns the value now. On a phone the UI thread keeps drawing frames the whole time.',
    line: 42,
    js: [value('0', 'held'), busy, frames(0)],
    driver: nativeDriver('held'),
    ui: [p('n', 'frames 1-19', 'ok')],
    out: upTo(6),
  },
  {
    title: 'Zero JS frames',
    caption:
      'The whole fade ran without a single frame callback in JavaScript. That is the point of the native driver: a busy JS thread can’t make the animation stutter.',
    line: 45,
    js: [value('0', 'held'), frames(0, 'ok')],
    driver: nativeDriver('held'),
    ui: [p('n', 'frames 1-19', 'ok')],
    out: upTo(7),
  },
  {
    title: 'What it can drive',
    caption:
      'The native driver only takes props that don’t need layout: transform, opacity, colours, border radius. For width or top React Native logs “not supported by native animated module”: use transform: scale or translate instead.',
    line: 29,
    js: [frames(0, 'ok')],
    driver: [p('tr', 'transform: yes', 'ok'), p('op', 'opacity: yes', 'ok'), p('w', 'width: no', 'lost')],
    ui: [p('n', 'frames 1-19', 'ok')],
    out: upTo(7),
  },
]
