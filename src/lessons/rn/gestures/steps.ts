import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with React Native 0.89's real JavaScript under Jest (`node scripts/check-rn-lesson.mjs src/lessons/rn/gestures`):
 * PanResponder, Animated and React's state updates are real. The touches are not: on a phone the responder system in
 * React Native's renderer builds the touch history from native touch events; here `finger()` builds the same
 * touchHistory object and the test fires the responder events with it. A busy JS thread is modelled by sending the
 * moves that would have queued up back to back. React Native Gesture Handler and Reanimated (the UI-thread fix) are not
 * installed and are described, not run. Output copied verbatim; identical over three runs.
 */
export const code = `import { useRef, useState } from 'react'
import { Animated, PanResponder } from
  'react-native'
import { render, fireEvent, screen } from
  '@testing-library/react-native'

let renders = 0
let moves = 0
function Card({ fix }) {
  renders++
  const [left, setLeft] = useState(0)
  const x = useRef(new Animated.Value(0)).current
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (e, g) => {
      moves++
      if (fix) x.setValue(g.dx) // no render
      else setLeft(g.dx)
    },
  })).current
  const move = [{ translateX: x }]
  return <Animated.View testID="card"
    {...pan.panHandlers}
    style={{ left, transform: move }} />
}

// Native reports the finger: x px at t ms
const finger = (x, t) => ({ touchHistory: {
  numberActiveTouches: 1, mostRecentTimeStamp: t,
  indexOfSingleActiveTouch: 0,
  touchBank: [{ touchActive: true,
    startPageX: 0, startPageY: 0, startTimeStamp: 0,
    currentPageX: x, currentPageY: 0,
    currentTimeStamp: t, previousPageX: x - 5,
    previousPageY: 0, previousTimeStamp: t - 8 }],
} })
const shown = () => screen.getByTestId('card')
  .props.style.transform[0].translateX
const send = (card, i) => fireEvent(card,
  'responderMove', finger(5 * i, 8 * i))

for (const fix of [false, true]) {
  console.log('---',
    fix ? 'Animated value' : 'setState')
  await render(<Card fix={fix} />)
  const card = screen.getByTestId('card')
  await fireEvent(card, 'responderGrant',
    finger(0, 0))
  renders = moves = 0
  // 120 Hz touch: a move every 8 ms, 5 px each
  for (let i = 1; i <= 24; i++) await send(card, i)
  console.log('moves handled in JS:', moves,
    '· renders:', renders)
  if (!fix) { await screen.unmount(); continue }

  // JS is busy for 96 ms: moves 25-36 wait in
  // line, then run back to back before a frame
  const before = shown()
  for (let i = 25; i <= 36; i++) await send(card, i)
  console.log('after the block: 12 moves at once,',
    before, '->', shown(), 'px')
}`

/** One plate in the scene: work on the JS thread, the gesture handler, or what native sends and shows. */
export interface Plate {
  id: string
  label: string
  /** run: running now · held: at rest · ok: skipped, off the JS thread, the fix · lost: work for nothing, late · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  js: Plate[]
  handler: Plate[]
  native: Plate[]
}

const OUT = [
  "--- setState",
  "moves handled in JS: 24 · renders: 24",
  "--- Animated value",
  "moves handled in JS: 24 · renders: 0",
  "after the block: 12 moves at once, 120 -> 180 px",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const pr = p('pr', 'PanResponder', 'held')
const moves = (state: Plate['state'] = 'run') => p('moves', 'moves: 24', state)
const touch = (label: string, state: Plate['state']) => p('touch', label, state)

export const steps: Step[] = [
  {
    title: 'PanResponder',
    caption:
      'PanResponder turns raw touch events into a gesture: how far the finger moved (dx, dy) and how fast. All of it is JavaScript, called once per touch event.',
    line: 13,
    js: [],
    handler: [pr, p('h', 'onMove: setLeft', 'held')],
    native: [],
    out: [],
  },
  {
    title: 'Native sends the finger',
    caption:
      'On a phone, the screen reports the finger 60 to 120 times a second and React Native passes each report to JS with its touch history. Here finger() builds that history.',
    line: 28,
    js: [],
    handler: [pr, p('h', 'onMove: setLeft', 'held')],
    native: [touch('touch: 120 Hz', 'run')],
    out: [],
  },
  {
    title: 'Every move is a render',
    caption:
      'A 192 ms drag at 120 Hz is 24 moves. Each one runs the handler in JS, and setLeft re-renders the card: 24 renders, each with its diff and commit, while the finger is still moving.',
    line: 51,
    js: [moves(), p('renders', 'renders: 24', 'lost')],
    handler: [pr, p('h', 'setLeft(dx)', 'lost')],
    native: [touch('24 moves', 'held'), p('card', 'left: 120', 'run')],
    out: upTo(2),
  },
  {
    title: 'An Animated value: no renders',
    caption:
      'x.setValue(dx) moves the card through Animated, which updates the native view without a React render. Same 24 moves, 0 renders. Animated.event([null, { dx: x }]) does the same thing.',
    line: 17,
    js: [moves(), p('renders', 'renders: 0', 'ok')],
    handler: [pr, p('h', 'x.setValue(dx)', 'ok')],
    native: [touch('24 moves', 'held'), p('card', 'translateX: 120', 'run')],
    out: upTo(4),
  },
  {
    title: 'Still one JS call per move',
    caption:
      'The renders are gone, but every move still has to reach JavaScript, run the handler and send the value back. The gesture is only as smooth as the JS thread is free.',
    line: 15,
    js: [moves('run'), p('renders', 'renders: 0', 'ok')],
    handler: [pr, p('h', 'x.setValue(dx)', 'held')],
    native: [touch('24 moves', 'run'), p('card', 'translateX: 120', 'held')],
    out: upTo(4),
  },
  {
    title: 'The moves pile up',
    caption:
      'JS is busy for 96 ms, so the 12 moves that arrive wait in line and then run back to back. The card sits still, then jumps from 120 to 180 px in one frame.',
    line: 59,
    js: [p('busy', 'busy: 96 ms', 'lost'), p('moves', 'moves: 12', 'run')],
    handler: [pr, p('h', 'x.setValue(dx)', 'held')],
    native: [p('queue', '12 moves wait', 'lost'), p('card', 'jump to 180', 'run')],
    out: upTo(5),
  },
  {
    title: 'Off the JS thread',
    caption:
      'Gesture libraries fix this by recognising the gesture on the UI thread. With Gesture Handler and Reanimated, the move callback is a worklet that runs there and moves the card without asking JS.',
    line: 15,
    js: [p('free', 'JS: free', 'off')],
    handler: [p('gh', 'Gesture Handler', 'ok'), p('wk', 'worklet: dx', 'ok')],
    native: [touch('touch: 120 Hz', 'ok'), p('card', 'translateX: dx', 'ok')],
    out: upTo(5),
  },
]
