import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with React Native 0.89's real JavaScript under Jest (`node scripts/check-rn-lesson.mjs src/lessons/rn/screens-stay-mounted`).
 * The stack navigator is modelled in the sample (push keeps the screen underneath mounted, as React Navigation's
 * native stack does); timers are Jest's fake timers, so 60 s pass instantly. Output identical over three runs.
 */
export const code = `import { useEffect, useState } from 'react'
import { Text } from 'react-native'
import { render, act, screen } from
  '@testing-library/react-native'

// A stack navigator, modelled in a few lines: like
// React Navigation's native stack, push keeps the
// screen underneath mounted.
let nav
function Stack({ screens }) {
  const [depth, setDepth] = useState(1)
  nav = {
    push: () => setDepth(2),
    pop: () => setDepth(1),
  }
  return screens.slice(0, depth).map((Screen, i) =>
    <Screen key={i} focused={i === depth - 1} />)
}

let polls = 0
function Orders() {
  useEffect(() => {
    const id = setInterval(() => polls++, 1000)
    return () => clearInterval(id)
  }, [])
  return <Text>orders</Text>
}
function FocusedOrders({ focused }) {
  useEffect(() => {
    if (!focused) return
    const id = setInterval(() => polls++, 1000)
    return () => clearInterval(id)
  }, [focused])
  return <Text>orders</Text>
}
const Details = () => <Text>details</Text>

jest.useFakeTimers()
const wait = async (label, ms) => {
  polls = 0
  await act(() => jest.advanceTimersByTime(ms))
  console.log(label, polls)
}
for (const List of [Orders, FocusedOrders]) {
  console.log('---', List.name)
  await render(<Stack screens={[List, Details]} />)
  await wait('orders, 5 s:', 5000)
  await act(() => nav.push())
  await wait('under details, 60 s:', 60000)
  await act(() => nav.pop())
  await wait('back on orders, 5 s:', 5000)
  await screen.unmount()
}`

/** One plate in the scene. */
export interface Plate {
  id: string
  label: string
  /** run: on screen, running · held: mounted at rest · ok: work that should run · lost: work for a screen nobody sees · off: cleared, unmounted */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "--- Orders",
  "orders, 5 s: 5",
  "under details, 60 s: 60",
  "back on orders, 5 s: 5",
  "--- FocusedOrders",
  "orders, 5 s: 5",
  "under details, 60 s: 0",
  "back on orders, 5 s: 5",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const orders = (state: Plate['state'], label = 'Orders') => p('orders', label, state)
const details = (state: Plate['state'] = 'run') => p('details', 'Details', state)
const timer = (state: Plate['state'], label = 'every 1 s') => p('timer', label, state)
const polls = (n: number, state: Plate['state']) => p('polls', `polls: ${n}`, state)

export const steps: Step[] = [
  {
    title: 'A stack of screens',
    caption:
      'The sample models a stack navigator in a few lines. Like React Navigation’s native stack, push draws the new screen on top and keeps the one underneath mounted.',
    line: 16,
    left: [orders('held')],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'Orders polls the server',
    caption:
      'Orders starts an interval when it mounts and clears it when it unmounts. That looks complete: the effect cleans up after itself.',
    line: 23,
    left: [orders('run')],
    mid: [timer('run')],
    right: [],
    out: upTo(1),
  },
  {
    title: 'Five seconds on screen',
    caption: 'While the user looks at the orders, the list polls once a second: 5 requests in 5 seconds. That is the job.',
    line: 47,
    left: [orders('run')],
    mid: [timer('run')],
    right: [polls(5, 'ok')],
    out: upTo(2),
  },
  {
    title: 'Push: Orders stays mounted',
    caption:
      'The user opens an order. Details is pushed on top, but Orders is not unmounted: it is still in the tree, under the new screen, and its effect has not cleaned up.',
    line: 48,
    left: [orders('held', 'Orders: under'), details()],
    mid: [timer('lost')],
    right: [],
    out: upTo(2),
  },
  {
    title: 'A minute of hidden polling',
    caption:
      'One minute on the details screen: 60 requests for a list nobody can see. On a phone that is battery, mobile data and server load.',
    line: 49,
    left: [orders('held', 'Orders: under'), details()],
    mid: [timer('lost')],
    right: [polls(60, 'lost')],
    out: upTo(3),
  },
  {
    title: 'Back again',
    caption: 'Pop removes Details and Orders is on screen again, still polling. Nothing looked wrong from the user’s side.',
    line: 51,
    left: [orders('run')],
    mid: [timer('run')],
    right: [polls(5, 'ok')],
    out: upTo(4),
  },
  {
    title: 'Run only while focused',
    caption:
      'FocusedOrders gets a focused flag and starts the interval only while it is the top screen. When focused turns false, the effect’s cleanup clears the interval.',
    line: 30,
    left: [orders('run', 'FocusedOrders')],
    mid: [timer('run')],
    right: [polls(5, 'ok')],
    out: upTo(6),
  },
  {
    title: 'Nothing under Details',
    caption:
      'Push makes focused false, the cleanup runs, and the minute under Details sends no requests at all. The screen is still mounted; only its work stopped.',
    line: 49,
    left: [orders('held', 'Orders: under'), details()],
    mid: [timer('off', 'cleared')],
    right: [polls(0, 'ok')],
    out: upTo(7),
  },
  {
    title: 'Back on screen, polling again',
    caption:
      'Pop makes it focused again, the effect runs again and polling resumes: 5 requests in 5 seconds. In React Navigation the hook for this is useFocusEffect.',
    line: 51,
    left: [orders('run', 'FocusedOrders')],
    mid: [timer('run')],
    right: [polls(5, 'ok')],
    out: upTo(8),
  },
  {
    title: 'Unmount still cleans up',
    caption:
      'When the screen is finally removed, the cleanup runs as always. Mounted is not the same as visible: tie work that is only for the user to focus, not to mount.',
    line: 52,
    left: [orders('off', 'unmounted')],
    mid: [timer('off', 'cleared')],
    right: [],
    out: upTo(8),
  },
]
