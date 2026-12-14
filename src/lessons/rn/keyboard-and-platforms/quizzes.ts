/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.80 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Wrapped the chat in KeyboardAvoidingView,
// so the keyboard no longer covers the input."
import {
  DeviceEventEmitter, KeyboardAvoidingView,
  TextInput,
} from 'react-native'
import { render, fireEvent, screen, act } from
  '@testing-library/react-native'

// The chat screen sits under a 100 px header.
render(
  <KeyboardAvoidingView testID="kav"
    behavior="padding" style={{ flex: 1 }}>
    <TextInput placeholder="Message" />
  </KeyboardAvoidingView>)

// Native: the view is laid out inside the screen,
// below the header; the keyboard's top is y 508.
const kav = screen.getByTestId('kav')
const layout = { x: 0, y: 0, width: 390,
  height: 744 }
await act(async () => fireEvent(kav, 'layout',
  { persist() {}, nativeEvent: { layout } }))
const kb = { screenX: 0, screenY: 508,
  width: 390, height: 336 }
await act(async () => DeviceEventEmitter.emit(
  'keyboardWillShow', { endCoordinates: kb }))

const pad = [kav.props.style].flat(9)
  .reduce((a, s) => ({ ...a, ...s }), {})
  .paddingBottom
const inputBottom = 100 + 744 - pad
console.log('paddingBottom:', pad)
console.log('covered by the keyboard:',
  inputBottom - 508, 'px')`,
    answer: "paddingBottom: 236 · covered by the keyboard: 100 px",
  },
  {
    code: `// @platform: android
import {
  DeviceEventEmitter, KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { render, fireEvent, screen, act } from
  '@testing-library/react-native'

const behavior = Platform.select({
  ios: 'padding',
  native: 'height',
})
render(<KeyboardAvoidingView testID="kav"
  behavior={behavior} style={{ flex: 1 }} />)

const kav = screen.getByTestId('kav')
const layout = { x: 0, y: 0, width: 390,
  height: 844 }
await act(async () => fireEvent(kav, 'layout',
  { persist() {}, nativeEvent: { layout } }))
const kb = { screenX: 0, screenY: 508,
  width: 390, height: 336 }
await act(async () => DeviceEventEmitter.emit(
  'keyboardDidShow', { endCoordinates: kb }))
const style = [kav.props.style].flat(9)
  .reduce((a, s) => ({ ...a, ...s }), {})
console.log('behavior:', behavior)
console.log('height:', style.height)`,
    answer: "behavior: height · height: 508",
  },
  {
    code: `import { useEffect, useState } from 'react'
import { DeviceEventEmitter, Keyboard, Text } from
  'react-native'
import { render, screen, act } from
  '@testing-library/react-native'

let calls = 0
function Composer() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    Keyboard.addListener('keyboardDidShow', () => {
      calls++
      setOpen(true)
    })
  }, [])
  return <Text>{open ? 'open' : 'closed'}</Text>
}

// The user opens the composer, leaves, comes back.
render(<Composer />)
screen.unmount()
render(<Composer />)
await act(async () => DeviceEventEmitter.emit(
  'keyboardDidShow',
  { endCoordinates: { height: 336 } }))
console.log('listener calls:', calls)`,
    answer: "listener calls: 2",
  },
]
