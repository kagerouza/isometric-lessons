/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.89 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "The slider's value lives in the screen so
// the price list can filter as you drag."
import { useRef, useState } from 'react'
import { PanResponder, Text, View } from
  'react-native'
import { render, fireEvent, screen } from
  '@testing-library/react-native'

let rowRenders = 0
function Row({ n }) {
  rowRenders++
  return <Text>price {n}</Text>
}
function Slider({ onChange }) {
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (e, g) => onChange(g.dx),
  })).current
  return <View testID="knob" {...pan.panHandlers} />
}
function Screen() {
  const [max, setMax] = useState(0)
  return (
    <>
      <Slider onChange={setMax} />
      {[...Array(30).keys()].map((n) =>
        <Row key={n} n={n} />)}
    </>
  )
}

// Native reports the finger: x px at t ms
const finger = (x, t) => ({ touchHistory: {
  numberActiveTouches: 1, mostRecentTimeStamp: t,
  indexOfSingleActiveTouch: 0,
  touchBank: [{ touchActive: true,
    startPageX: 0, startPageY: 0, startTimeStamp: 0,
    currentPageX: x, currentPageY: x,
    currentTimeStamp: t, previousPageX: x - 5,
    previousPageY: x - 5,
    previousTimeStamp: t - 8 }],
} })
await render(<Screen />)
const knob = screen.getByTestId('knob')
await fireEvent(knob, 'responderGrant',
  finger(0, 0))
rowRenders = 0
for (let i = 1; i <= 10; i++)
  await fireEvent(knob, 'responderMove',
    finger(5 * i, 8 * i))
console.log('row renders for one short drag:',
  rowRenders)`,
    answer: "row renders for one short drag: 300",
  },
  {
    code: `import { Animated, PanResponder, View } from
  'react-native'
import { render, fireEvent, screen } from
  '@testing-library/react-native'

const x = new Animated.Value(0)
const pan = PanResponder.create({
  onStartShouldSetPanResponder: () => true,
  onPanResponderMove: Animated.event(
    [null, { dx: x }],
    { useNativeDriver: true },
  ),
})
await render(
  <View testID="card" {...pan.panHandlers} />)

// Native reports the finger: x px at t ms
const finger = (x, t) => ({ touchHistory: {
  numberActiveTouches: 1, mostRecentTimeStamp: t,
  indexOfSingleActiveTouch: 0,
  touchBank: [{ touchActive: true,
    startPageX: 0, startPageY: 0, startTimeStamp: 0,
    currentPageX: x, currentPageY: x,
    currentTimeStamp: t, previousPageX: x - 5,
    previousPageY: x - 5,
    previousTimeStamp: t - 8 }],
} })
const card = screen.getByTestId('card')
await fireEvent(card, 'responderGrant',
  finger(0, 0))
await fireEvent(card, 'responderMove',
  finger(40, 8))
console.log('x:', x.__getValue())`,
    answer: "error · TypeError: config.onPanResponderMove is not a function",
  },
  {
    code: `import { useRef, useState } from 'react'
import { PanResponder, View } from 'react-native'
import { render, fireEvent, screen } from
  '@testing-library/react-native'

let renders = 0
function Card() {
  renders++
  const [x, setX] = useState(0)
  const [y, setY] = useState(0)
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (e, g) => {
      setX(g.dx)
      setY(g.dy)
    },
  })).current
  return <View testID="card" {...pan.panHandlers}
    style={{ left: x, top: y }} />
}

// Native reports the finger: x px at t ms
const finger = (x, t) => ({ touchHistory: {
  numberActiveTouches: 1, mostRecentTimeStamp: t,
  indexOfSingleActiveTouch: 0,
  touchBank: [{ touchActive: true,
    startPageX: 0, startPageY: 0, startTimeStamp: 0,
    currentPageX: x, currentPageY: x,
    currentTimeStamp: t, previousPageX: x - 5,
    previousPageY: x - 5,
    previousTimeStamp: t - 8 }],
} })
await render(<Card />)
const card = screen.getByTestId('card')
await fireEvent(card, 'responderGrant',
  finger(0, 0))
renders = 0
for (let i = 1; i <= 10; i++)
  await fireEvent(card, 'responderMove',
    finger(5 * i, 8 * i))
console.log('renders:', renders)
console.log(screen.getByTestId('card').props.style)`,
    answer: "renders: 10 · { left: 50, top: 50 }",
  },
]
