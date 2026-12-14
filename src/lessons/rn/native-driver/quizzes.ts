/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.80 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "All three steps use the native driver, so
// the whole intro runs on the UI thread."
import { Animated, NativeModules } from
  'react-native'
import { act } from '@testing-library/react-native'

jest.useFakeTimers()
const native = NativeModules.NativeAnimatedModule
const starts = () =>
  native.startAnimatingNode.mock.calls.length

const logo = new Animated.Value(0)
const to = (toValue) => Animated.timing(logo, {
  toValue, duration: 100, useNativeDriver: true,
})
Animated.sequence([to(1), to(0.8), to(1)]).start()
console.log('started right away:', starts())
await act(async () => jest.runAllTimers())
console.log('started in all:', starts())`,
    answer: "started right away: 1 · started in all: 3",
  },
  {
    code: `import { Animated, NativeModules } from
  'react-native'
import { act } from '@testing-library/react-native'

jest.useFakeTimers()
const native = NativeModules.NativeAnimatedModule
const starts = () =>
  native.startAnimatingNode.mock.calls.length

const pulse = new Animated.Value(0)
Animated.loop(
  Animated.timing(pulse, {
    toValue: 1, duration: 100,
    useNativeDriver: true,
  }),
  { iterations: 3 },
).start()
console.log('started right away:', starts())
await act(async () => jest.runAllTimers())
console.log('started in all:', starts())`,
    answer: "started right away: 1 · started in all: 1",
  },
  {
    code: `import { Animated } from 'react-native'
import { act } from '@testing-library/react-native'

jest.useFakeTimers()
let frames = 0
global.requestAnimationFrame = (cb) =>
  setTimeout(() => {
    frames++
    cb(Date.now())
  }, 16)

const opacity = new Animated.Value(0)
const seen = []
opacity.addListener(({ value }) =>
  seen.push(value.toFixed(2)))
Animated.timing(opacity, {
  toValue: 1, duration: 160, useNativeDriver: false,
}).start()
// the screen mounts: JS is busy for 1 s
jest.setSystemTime(Date.now() + 1000)
await act(async () => jest.runAllTimers())
console.log('frames:', frames)
console.log('values:', seen.join(' '))`,
    answer: "frames: 1 · values: 1.00",
  },
]
