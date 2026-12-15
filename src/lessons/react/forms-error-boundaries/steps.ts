import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19, development build, jsdom), three runs, same output.
// The driver (hidden) mounts <Boundary><Form /></Boundary>, types "Adam" into #name and "buy milk" into #note,
// clicks #save, clicks #x, then types "" into #name.
// Simulated: Node runs setTimeout callbacks, not the page, so the driver forwards the timer's uncaught exception to
// window as an ErrorEvent, which is what a browser does with it. The click error is reported to window by jsdom itself.
// Long React messages are cut with "…"; React's console.error for the caught error prints the error and its stack
// first, and the console shows its message line.
export const code = `import { Component, useRef, useState } from 'react';
function Form() {
  const [name, setName] = useState('Ada'); // in state
  const note = useRef(null); // in the DOM
  console.log(\`render '\${name}'\`);
  const save = () => {
    console.log('save', name, note.current.value);
    setTimeout(() => { throw Error('save failed'); });
  };
  return (<>
    <b>{name[0].toUpperCase()}</b>
    <input id="name" value={name}
      onChange={(e) => setName(e.target.value)} />
    <input id="note" ref={note} defaultValue="hi" />
    <input id="tag" value="js" />
    <button id="save" onClick={save}>save</button>
    <button onClick={() => { throw Error('x'); }} />
  </>);
}

class Boundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    console.log('fallback for', error.message);
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return <p>Something broke</p>;
  }
}
window.addEventListener('error', (e) => {
  e.preventDefault();
  console.log('window got', e.error.message);
});
// then: type in both, save, click x, clear name`

/** idle: mounted, not running · render: rendering or handling an event now · threw: its render threw · gone: unmounted */
export type FormState = 'idle' | 'render' | 'threw' | 'gone'

/** idle: just passing children through · caught: holds an error and renders the fallback */
export type BoundaryState = 'idle' | 'caught'

export type FieldId = 'name' | 'note' | 'tag'

/** state: value lives in React state · dom: value lives in the DOM node · locked: value prop with no onChange */
export type FieldKind = 'state' | 'dom' | 'locked'

export interface Step extends BaseStep {
  form: FormState
  boundary: BoundaryState
  fields: { id: FieldId; text: string; kind: FieldKind; active?: boolean }[]
  /** Errors that went past the boundary to window's error listener. */
  escaped: { id: string; text: string; active?: boolean }[]
  /** The read-only warning is showing on the tag field. */
  warn?: boolean
}

const WARN = 'You provided a `value` prop to a form field without an `onChange` handler. …'
const FALLBACK = "fallback for Cannot read properties of undefined (reading 'toUpperCase')"
const CAUGHT = 'The above error occurred in the <Form> component. …'
const OUT = [
  "render 'Ada'",
  WARN,
  "render 'Adam'",
  'save Adam buy milk',
  'window got save failed',
  'window got x',
  "render ''",
  FALLBACK,
  "render ''",
  FALLBACK,
  CAUGHT,
]

type Field = Step['fields'][number]
const fields = (name: string, note: string, active?: FieldId): Field[] => [
  { id: 'name', text: `name: ${name}`, kind: 'state', active: active === 'name' },
  { id: 'note', text: `note: ${note}`, kind: 'dom', active: active === 'note' },
  { id: 'tag', text: 'tag: read-only', kind: 'locked', active: active === 'tag' },
]
const SAVE = { id: 'save', text: 'save (timer)' }
const X = { id: 'x', text: 'x (onClick)' }

export const steps: Step[] = [
  {
    title: 'Mount: Form renders inside Boundary',
    caption:
      'Boundary has no error, so it just renders its children. Form renders with name = "Ada" from state. The note field starts from defaultValue and React never touches it again.',
    line: 5,
    form: 'render',
    boundary: 'idle',
    fields: fields('Ada', 'hi'),
    escaped: [],
    out: OUT.slice(0, 1),
  },
  {
    title: 'value without onChange: a warning',
    caption:
      'The tag input has value="js" and no onChange. React warns: the user can type, but React puts "js" back after every keystroke. Add onChange, use defaultValue, or mark it readOnly.',
    line: 15,
    form: 'idle',
    boundary: 'idle',
    fields: fields('Ada', 'hi', 'tag'),
    escaped: [],
    warn: true,
    out: OUT.slice(0, 2),
  },
  {
    title: 'Typing in a controlled field',
    caption:
      'Typing "Adam" fires onChange, which calls setName. Form renders again and React writes "Adam" back into the input. State is the source of truth: one render per keystroke.',
    line: 13,
    form: 'render',
    boundary: 'idle',
    fields: fields('Adam', 'hi', 'name'),
    escaped: [],
    warn: true,
    out: OUT.slice(0, 3),
  },
  {
    title: 'Typing in an uncontrolled field',
    caption:
      'Typing "buy milk" into note changes only the DOM node. No state changes, so nothing renders and nothing is logged. React does not know the value yet.',
    line: 14,
    form: 'idle',
    boundary: 'idle',
    fields: fields('Adam', 'buy milk', 'note'),
    escaped: [],
    warn: true,
    out: OUT.slice(0, 3),
  },
  {
    title: 'Save: read state and the DOM',
    caption:
      'The handler reads name from this render\'s state and the note straight from the DOM through the ref. A form submit could read it with new FormData(form) instead.',
    line: 7,
    form: 'render',
    boundary: 'idle',
    fields: fields('Adam', 'buy milk'),
    escaped: [],
    warn: true,
    out: OUT.slice(0, 4),
  },
  {
    title: 'A timer throws: Boundary never sees it',
    caption:
      'The timer callback runs later, outside any render. React is not on the stack, so the error goes straight to window\'s error listener. The form stays on screen as if nothing happened.',
    line: 8,
    form: 'idle',
    boundary: 'idle',
    fields: fields('Adam', 'buy milk'),
    escaped: [{ ...SAVE, active: true }],
    warn: true,
    out: OUT.slice(0, 5),
  },
  {
    title: 'An event handler throws: same story',
    caption:
      'Clicking x throws inside onClick. Event handlers run after rendering is done, so Boundary is not involved: window gets the error and the UI does not change.',
    line: 17,
    form: 'idle',
    boundary: 'idle',
    fields: fields('Adam', 'buy milk'),
    escaped: [SAVE, { ...X, active: true }],
    warn: true,
    out: OUT.slice(0, 6),
  },
  {
    title: 'Clear the name: the render throws',
    caption:
      'Setting name to "" renders Form, and name[0] is undefined, so .toUpperCase() throws during render. This one React catches: it finds the nearest boundary above Form.',
    line: 11,
    form: 'threw',
    boundary: 'idle',
    fields: fields('', 'buy milk', 'name'),
    escaped: [SAVE, X],
    warn: true,
    out: OUT.slice(0, 7),
  },
  {
    title: 'Boundary catches and renders the fallback',
    caption:
      'getDerivedStateFromError stores the error, and Boundary renders again, now with the fallback. React then retries the whole render once from scratch, fails the same way, and catches again.',
    line: 24,
    form: 'threw',
    boundary: 'caught',
    fields: fields('', 'buy milk'),
    escaped: [SAVE, X],
    warn: true,
    out: OUT.slice(0, 10),
  },
  {
    title: 'Commit: Form is gone, the fallback stays',
    caption:
      'React commits the fallback and removes Form with all its state and DOM: the typed note is lost. It logs the caught error. Errors in handlers and timers are still yours to catch.',
    line: 29,
    form: 'gone',
    boundary: 'caught',
    fields: [],
    escaped: [SAVE, X],
    out: OUT,
  },
]
