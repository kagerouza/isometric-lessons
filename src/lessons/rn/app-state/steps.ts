import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with React Native 0.89's real JavaScript under Jest (`node scripts/check-rn-lesson.mjs src/lessons/rn/app-state`).
 * The OS is played by the sample: React Native's test setup mocks AppState, so the sample keeps a set of live listeners
 * and sends 'change' events to them. A suspended app is modelled by moving the clock (jest.setSystemTime) without
 * running any timer. Output identical over three runs.
 */
export const code = `import { useEffect } from 'react'
import { AppState, Text } from 'react-native'
import { render, act, screen } from
  '@testing-library/react-native'

// The OS, played by the sample. In the background
// the app is suspended: the clock moves on, but no
// JS timer fires.
const live = new Set()
AppState.addEventListener.mockImplementation(
  (_, fn) => {
    live.add(fn)
    return { remove: () => live.delete(fn) }
  })
const send = (s) =>
  act(() => live.forEach((f) => f(s)))
const away = (ms) =>
  jest.setSystemTime(Date.now() + ms)

let loadedAt
const load = () => { loadedAt = Date.now() }
function Prices() {
  useEffect(() => {
    load()
    const id = setInterval(load, 30000)
    return () => clearInterval(id)
  }, [])
  return <Text>prices</Text>
}
function FreshPrices() {
  useEffect(() => {
    load()
    const id = setInterval(load, 30000)
    const sub = AppState.addEventListener('change',
      (state) => {
        const age = Date.now() - loadedAt
        if (state === 'active' && age > 30e3) load()
      })
    return () => {
      clearInterval(id)
      sub.remove()
    }
  }, [])
  return <Text>prices</Text>
}

jest.useFakeTimers()
const age = () => (Date.now() - loadedAt) / 1000
for (const Screen of [Prices, FreshPrices]) {
  console.log('---', Screen.name)
  await render(<Screen />)
  await act(() => jest.advanceTimersByTime(10000))
  await send('background')
  away(600000)
  await send('active')
  console.log('data age on return:', age(), 's')
  await act(() => jest.advanceTimersByTime(19000))
  console.log('19 s later:', age(), 's')
  await screen.unmount()
}`

/** One plate in the scene. */
export interface Plate {
  id: string
  label: string
  /** run: running now, an event arriving · held: at rest or suspended · ok: fresh, the fix · lost: stale data on screen · off: removed */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "--- Prices",
  "data age on return: 610 s",
  "19 s later: 629 s",
  "--- FreshPrices",
  "data age on return: 0 s",
  "19 s later: 19 s",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const app = (state: 'active' | 'background', label = 'Prices') => [
  p('app', state, state === 'active' ? 'run' : 'held'),
  p('screen', label, state === 'active' ? 'run' : 'held'),
]
const timer = (state: Plate['state'], label = 'every 30 s') => p('timer', label, state)
const listener = (state: Plate['state'], label = 'on change') => p('listener', label, state)
const event = (name: string) => p('event', `'${name}'`, 'run')
const age = (s: number, state: Plate['state']) => p('age', `age: ${s} s`, state)

export const steps: Step[] = [
  {
    title: 'The OS, played by the sample',
    caption:
      'React Native’s test setup mocks AppState, so the sample plays the OS: send() delivers a change event, and away() moves the clock without running a timer, the way a suspended app sees it.',
    line: 17,
    left: app('active'),
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'Prices polls every 30 s',
    caption: 'The screen loads prices when it mounts and again every 30 seconds. On screen, the data is never more than 30 s old.',
    line: 25,
    left: app('active'),
    mid: [timer('run')],
    right: [age(0, 'ok')],
    out: upTo(1),
  },
  {
    title: 'The user switches apps',
    caption:
      'Ten seconds in, the user answers a message. The app goes to the background, and soon after the OS suspends it: JavaScript stops, so the interval stops too.',
    line: 53,
    left: app('background'),
    mid: [timer('held', 'suspended'), event('background')],
    right: [age(10, 'held')],
    out: upTo(1),
  },
  {
    title: 'Ten minutes away',
    caption: 'The clock moves on ten minutes. Nothing in the app runs, so nothing notices that the prices are getting old.',
    line: 54,
    left: app('background'),
    mid: [timer('held', 'suspended')],
    right: [age(610, 'lost')],
    out: upTo(1),
  },
  {
    title: 'Back, showing old prices',
    caption:
      'The user returns and the screen is exactly as they left it: prices 610 seconds old. The interval picks up where it stopped, with 20 seconds still to go.',
    line: 56,
    left: app('active'),
    mid: [timer('run', 'next in 20 s'), event('active')],
    right: [age(610, 'lost')],
    out: upTo(2),
  },
  {
    title: 'Still stale 19 s later',
    caption:
      '19 seconds after returning, the screen still shows the old prices, now 629 s old. On a stocks or delivery screen, that is the moment the user acts on them.',
    line: 58,
    left: app('active'),
    mid: [timer('run', 'next in 1 s')],
    right: [age(629, 'lost')],
    out: upTo(3),
  },
  {
    title: 'Listen for the change',
    caption:
      'FreshPrices also subscribes to AppState. When the app becomes active again, it checks how old the data is and loads at once if it is older than 30 s.',
    line: 37,
    left: app('active', 'FreshPrices'),
    mid: [timer('run'), listener('ok')],
    right: [age(0, 'ok')],
    out: upTo(4),
  },
  {
    title: 'Fresh on return',
    caption:
      'The same ten minutes away. On return the listener runs before the user can read anything stale, and the data is 0 seconds old.',
    line: 55,
    left: app('active', 'FreshPrices'),
    mid: [timer('run', 'next in 20 s'), listener('run'), event('active')],
    right: [age(0, 'ok')],
    out: upTo(5),
  },
  {
    title: 'And it stays fresh',
    caption: '19 seconds later the data is 19 s old, and the interval keeps it within 30 s from here on.',
    line: 58,
    left: app('active', 'FreshPrices'),
    mid: [timer('run'), listener('ok')],
    right: [age(19, 'ok')],
    out: upTo(6),
  },
  {
    title: 'Remove the listener',
    caption:
      'addEventListener returns a subscription. The cleanup removes it with the interval; forget it and every visit to the screen adds another listener that never goes away.',
    line: 41,
    left: [p('screen', 'unmounted', 'off')],
    mid: [timer('off', 'cleared'), listener('off', 'removed')],
    right: [],
    out: upTo(6),
  },
]
