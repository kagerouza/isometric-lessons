import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with React Native 0.80's real JavaScript under Jest (`node scripts/check-rn-lesson.mjs
 * src/lessons/rn/keyboard-and-platforms`): Platform, Keyboard, KeyboardAvoidingView and the event emitter are real. The
 * native side is modelled in the sample: the view's layout event and the keyboard events each OS sends (iOS: Will and
 * Did, Android: Did only) are emitted by the test. The console is the iOS run (the default). The same file run as
 * Android (a `// @platform: android` header) prints, three times identically:
 *   Platform.OS: android · keyboardDidShow · paddingBottom: none · isVisible: true · paddingBottom: none · isVisible: false
 * which the last step quotes. Output copied verbatim; identical over three runs.
 */
export const code = `import {
  DeviceEventEmitter, Keyboard,
  KeyboardAvoidingView, Platform, TextInput,
} from 'react-native'
import { render, fireEvent, screen, act } from
  '@testing-library/react-native'

function Chat() {
  return (
    <KeyboardAvoidingView testID="kav"
      behavior={Platform.select({
        ios: 'padding',
        android: undefined, // the OS resizes
      })}
      style={{ flex: 1 }}>
      <TextInput placeholder="Message" />
    </KeyboardAvoidingView>
  )
}
console.log('Platform.OS:', Platform.OS)
Keyboard.addListener('keyboardWillShow',
  () => console.log('keyboardWillShow'))
Keyboard.addListener('keyboardDidShow',
  () => console.log('keyboardDidShow'))
render(<Chat />)

// Native: a 390 × 844 screen, a keyboard 336 tall.
// iOS sends Will (before it slides in) and Did
// (after); Android sends only Did.
const kav = screen.getByTestId('kav')
const layout = { x: 0, y: 0, width: 390,
  height: 844 }
await act(async () => fireEvent(kav, 'layout',
  { persist() {}, nativeEvent: { layout } }))
const kb = { screenX: 0, screenY: 508,
  width: 390, height: 336 }
const e = { endCoordinates: kb }
const native = (what) => act(async () => {
  if (Platform.OS === 'ios') DeviceEventEmitter
    .emit('keyboardWill' + what, e)
  DeviceEventEmitter.emit('keyboardDid' + what, e)
})
const padding = () => [kav.props.style].flat(9)
  .reduce((a, s) => ({ ...a, ...s }), {})
  .paddingBottom ?? 'none'

await native('Show')
console.log('paddingBottom:', padding())
console.log('isVisible:', Keyboard.isVisible())
await native('Hide')
console.log('paddingBottom:', padding())
console.log('isVisible:', Keyboard.isVisible())`

/** One plate in the scene: something in JS, in the KeyboardAvoidingView, or on the native side. */
export interface Plate {
  id: string
  label: string
  /** run: running now · held: at rest · ok: the fix, visible · lost: covered, missed · off: never happens here */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  js: Plate[]
  kav: Plate[]
  native: Plate[]
}

const OUT = [
  "Platform.OS: ios",
  "keyboardWillShow",
  "keyboardDidShow",
  "paddingBottom: 336",
  "isVisible: true",
  "paddingBottom: 0",
  "isVisible: false",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const os = (state: Plate['state'] = 'held') => p('os', 'OS: ios', state)
const will = (state: Plate['state'] = 'held') => p('will', 'will (iOS)', state)
const did = (state: Plate['state'] = 'held') => p('did', 'did (both)', state)
const ios = (state: Plate['state'] = 'held') => p('ios', 'ios: padding', state)
const frame = (state: Plate['state'] = 'held') => p('frame', 'frame: 0-844', state)
const view = (state: Plate['state'] = 'held') => p('view', 'view: 0-844', state)
const keyboard = (state: Plate['state'] = 'held') => p('kb', 'keyboard: 336', state)

export const steps: Step[] = [
  {
    title: 'One file, two platforms',
    caption:
      'Platform.select returns the value for the OS the app is running on. Here: padding on iOS, no behavior on Android, where the system resizes the window for the keyboard.',
    line: 11,
    js: [],
    kav: [ios(), p('android', 'android: none', 'held')],
    native: [],
    out: [],
  },
  {
    title: 'Which OS?',
    caption:
      'Platform.OS is a plain string, fixed when the app starts. The console here is the iOS run; the last step shows the same file run as Android.',
    line: 20,
    js: [os('run')],
    kav: [ios(), p('android', 'android: none', 'held')],
    native: [],
    out: upTo(1),
  },
  {
    title: 'Will and Did',
    caption:
      'keyboardWillShow fires before the keyboard slides in, keyboardDidShow after. Android sends only the Did events, so code that waits for keyboardWillShow never runs there.',
    line: 21,
    js: [os(), will(), did()],
    kav: [ios()],
    native: [],
    out: upTo(1),
  },
  {
    title: 'The view learns its frame',
    caption:
      'Native lays the view out: it fills the 844 px screen. KeyboardAvoidingView keeps that frame, because it will compare it with where the keyboard’s top edge lands.',
    line: 33,
    js: [os(), will(), did()],
    kav: [ios(), frame('run')],
    native: [view('run')],
    out: upTo(1),
  },
  {
    title: 'The keyboard shows',
    caption:
      'On iOS, Will arrives first with the keyboard’s final frame, then Did. KeyboardAvoidingView listens to Will, so it can move in step with the keyboard’s own animation.',
    line: 47,
    js: [os(), will('run'), did('run')],
    kav: [ios(), frame()],
    native: [view(), keyboard('run')],
    out: upTo(3),
  },
  {
    title: 'Padding: the overlap',
    caption:
      'The keyboard’s top is at y 508 and the view ends at 844, so they overlap by 336 px. paddingBottom: 336 pushes the input up above the keyboard.',
    line: 48,
    js: [os(), will(), did()],
    kav: [ios(), frame(), p('pad', 'padding: 336', 'ok')],
    native: [view(), keyboard(), p('input', 'input visible', 'ok')],
    out: upTo(5),
  },
  {
    title: 'Hidden again',
    caption:
      'keyboardWillHide clears the padding before the keyboard slides away. Keyboard.isVisible() follows the Did events.',
    line: 50,
    js: [os(), will(), did()],
    kav: [ios(), frame(), p('pad', 'padding: 0', 'held')],
    native: [view()],
    out: upTo(7),
  },
  {
    title: 'The same file on Android',
    caption:
      'Run as Android, the file prints only keyboardDidShow, and paddingBottom: none both times: with no behavior the view adds nothing, because the window itself shrinks to 508.',
    line: 13,
    js: [p('os', 'OS: android', 'held'), p('will', 'will: never', 'off'), did('run')],
    kav: [p('android', 'android: none', 'ok')],
    native: [p('view', 'window: 0-508', 'ok'), keyboard()],
    out: upTo(7),
  },
]
