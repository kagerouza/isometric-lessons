import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * Server Actions. Built and served with Next.js 16.5.1 (`next build`, `next start`); the form was
 * driven with playwright-core in headless Edge (JavaScript on, then off) and with curl. The listing is
 * the app's files minus app/layout.tsx. Request headers, status codes, content types and server log
 * lines are copied verbatim. Placeholders: <action-id> is a 42-character hash Next derives at build
 * time, `boundary=…` is a random multipart boundary.
 */
export const code = `// app/actions.ts
'use server'
import { revalidatePath } from 'next/cache'
import { todos } from './db'

export async function addTodo(form: FormData) {
  const text = String(form.get('text') ?? '').trim()
  if (!text) return
  todos.push(text)
  console.log('addTodo:', text)
  revalidatePath('/')
}

// app/page.tsx
import { addTodo } from './actions'
import { todos } from './db'

export default function Page() {
  console.log('render /:', todos.length, 'todos')
  return (
    <main>
      <ul>
        {todos.map((t) => <li key={t}>{t}</li>)}
      </ul>
      <form action={addTodo}>
        <input name="text" />
        <button>Add</button>
      </form>
    </main>
  )
}

// app/db.ts: export const todos = ['buy milk']`

export type Zone = 'browser' | 'wire' | 'server' | 'cache'
/** idle · run: executing now · done: finished this request */
export type Work = 'idle' | 'run' | 'done'

export interface Packet {
  /** Stays the same while one message travels, so the block springs instead of re-mounting. */
  id: string
  label: string
  kind: 'req' | 'res'
}

export interface Step extends BaseStep {
  focus: Zone
  /** Who is on the left: a page with JavaScript, one without, or a script. */
  client: 'js' | 'nojs' | 'curl'
  /** The <li> items the browser shows. */
  items: string[]
  /** What is typed in the input. */
  input: string
  /** The form is being submitted. */
  submitting?: boolean
  packet?: Packet
  action: Work
  page: Work
  /** Length of the todos array on the server. */
  todos: number
  /** The prerendered HTML + RSC for "/" from the build. */
  cache: 'fresh' | 'stale'
  /** Mark the request as abuse (alert ring). */
  alert?: boolean
}

const B1 = 'build · render /: 1 todos'
const B2 = 'build · ┌ ○ /'
const B3 = 'build · ○  (Static)  prerendered as static content'
const BUILD = [B1, B2, B3]
const G1 = 'http · GET / → 200 · text/html; charset=utf-8'
const H1 = 'http · POST / · next-action: <action-id>'
const H2 = 'http · accept: text/x-component'
const H3 = 'http · content-type: multipart/form-data; boundary=…'
const S1 = 'server · addTodo: walk dog'
const S2 = 'server · render /: 2 todos'
const R1 = 'http · 200 · content-type: text/x-component'
const R2 = 'http · x-action-revalidated: 1'
const BR = 'browser · ul: buy milk | walk dog · requests: 1'
const N1 = 'server · render /: 2 todos'
const N2 = 'http · POST / · $ACTION_ID_<action-id> (form field)'
const N3 = 'server · addTodo: feed cat'
const N4 = 'server · render /: 3 todos'
const N5 = 'http · 200 · content-type: text/html; charset=utf-8'
const C0 = 'server · render /: 3 todos'
const C1 = 'server · ⚠ Missing `origin` header from a forwarded Server Actions request.'
const C2 = 'server · addTodo: spam'
const C3 = 'server · render /: 4 todos'

const JS_DONE = [...BUILD, G1, H1, H2, H3, S1, S2, R1, R2, BR]
const NOJS_DONE = [...JS_DONE, N1, N2, N3, N4, N5]

const one = ['buy milk']
const two = ['buy milk', 'walk dog']
const three = ['buy milk', 'walk dog', 'feed cat']

export const steps: Step[] = [
  {
    title: 'The build renders / once',
    caption:
      'Page reads todos and nothing per-request, so next build prerenders / as static (○). The render log prints during the build, not when someone visits.',
    line: 19,
    focus: 'cache',
    client: 'js',
    items: [],
    input: '',
    action: 'idle',
    page: 'done',
    todos: 1,
    cache: 'fresh',
    out: BUILD,
  },
  {
    title: 'The form points at an id',
    caption:
      'The browser gets the prerendered HTML. addTodo never leaves the server: the form only carries a reference to it, an action id Next derived from the function at build time.',
    line: 25,
    focus: 'browser',
    client: 'js',
    items: one,
    input: '',
    action: 'idle',
    page: 'idle',
    todos: 1,
    cache: 'fresh',
    out: [...BUILD, G1],
  },
  {
    title: 'Submit becomes a POST',
    caption:
      'Type "walk dog" and press Add. React stops the browser’s own submit and sends a fetch: POST to the same URL, the action id in a Next-Action header, the fields as FormData.',
    line: 25,
    focus: 'wire',
    client: 'js',
    items: one,
    input: 'walk dog',
    submitting: true,
    packet: { id: 'js-req', label: 'POST /', kind: 'req' },
    action: 'idle',
    page: 'idle',
    todos: 1,
    cache: 'fresh',
    out: [...BUILD, G1, H1, H2, H3],
  },
  {
    title: 'The action runs on the server',
    caption:
      'Next looks the id up and calls addTodo with the FormData. It checks the text, pushes it and logs. This is ordinary server code: it could query a database or read cookies.',
    line: 9,
    focus: 'server',
    client: 'js',
    items: one,
    input: 'walk dog',
    submitting: true,
    action: 'run',
    page: 'idle',
    todos: 2,
    cache: 'fresh',
    out: [...BUILD, G1, H1, H2, H3, S1],
  },
  {
    title: 'revalidatePath marks / stale',
    caption:
      'revalidatePath(\'/\') does not render anything by itself. It marks the cached / as stale, and tells Next that this action’s response should carry a fresh render of the page.',
    line: 11,
    focus: 'cache',
    client: 'js',
    items: one,
    input: 'walk dog',
    submitting: true,
    action: 'run',
    page: 'idle',
    todos: 2,
    cache: 'stale',
    out: [...BUILD, G1, H1, H2, H3, S1],
  },
  {
    title: 'The same request renders /',
    caption:
      'Still inside the POST, Next renders Page again with the new array. The server log shows the order: the action first, then the render it triggered.',
    line: 19,
    focus: 'server',
    client: 'js',
    items: one,
    input: 'walk dog',
    submitting: true,
    action: 'done',
    page: 'run',
    todos: 2,
    cache: 'stale',
    out: [...BUILD, G1, H1, H2, H3, S1, S2],
  },
  {
    title: 'One response, RSC inside',
    caption:
      'The answer is text/x-component: an RSC payload holding the action’s return value and the new tree for /. x-action-revalidated: 1 tells the router the tree changed.',
    line: 11,
    focus: 'wire',
    client: 'js',
    items: one,
    input: 'walk dog',
    submitting: true,
    packet: { id: 'js-res', label: 'RSC payload', kind: 'res' },
    action: 'done',
    page: 'done',
    todos: 2,
    cache: 'stale',
    out: [...BUILD, G1, H1, H2, H3, S1, S2, R1, R2],
  },
  {
    title: 'The list updates, no second request',
    caption:
      'The router swaps in the new tree: "walk dog" appears and React resets the form, so the input is empty. Playwright counted one request for the whole submit.',
    line: 23,
    focus: 'browser',
    client: 'js',
    items: two,
    input: '',
    action: 'idle',
    page: 'idle',
    todos: 2,
    cache: 'stale',
    out: JS_DONE,
  },
  {
    title: 'JavaScript off: a stale page re-renders',
    caption:
      'Open / in a browser with JavaScript disabled. The cached page was marked stale, so this GET renders it again. The HTML form has method POST and a hidden $ACTION_ID_ input.',
    line: 25,
    focus: 'browser',
    client: 'nojs',
    items: two,
    input: '',
    action: 'idle',
    page: 'done',
    todos: 2,
    cache: 'fresh',
    out: [...JS_DONE, N1],
  },
  {
    title: 'A plain HTML form post',
    caption:
      'Submit "feed cat". No React, no fetch: the browser posts the form as a document navigation. No Next-Action header; the action id travels as the hidden field’s name.',
    line: 25,
    focus: 'wire',
    client: 'nojs',
    items: two,
    input: 'feed cat',
    submitting: true,
    packet: { id: 'nojs-req', label: 'POST /', kind: 'req' },
    action: 'idle',
    page: 'idle',
    todos: 2,
    cache: 'fresh',
    out: [...JS_DONE, N1, N2],
  },
  {
    title: 'Same action, HTML back',
    caption:
      'The server runs the same addTodo, renders the page, and answers with a full HTML document instead of an RSC payload. The form works before any JavaScript loads.',
    line: 9,
    focus: 'browser',
    client: 'nojs',
    items: three,
    input: '',
    action: 'done',
    page: 'done',
    todos: 3,
    cache: 'stale',
    out: [...JS_DONE, N1, N2, N3, N4, N5],
  },
  {
    title: 'Anyone can call it',
    caption:
      'curl GETs / (stale, so it renders again) and copies the action id from the HTML. It posts it with text=spam and no Origin header: Next only warns, runs addTodo, returns 200.',
    line: 6,
    focus: 'wire',
    client: 'curl',
    items: [],
    input: '',
    packet: { id: 'curl-req', label: 'POST /', kind: 'req' },
    action: 'done',
    page: 'idle',
    todos: 4,
    cache: 'stale',
    alert: true,
    out: [...NOJS_DONE, C0, C1, C2, C3, N5],
  },
  {
    title: 'Checks belong inside',
    caption:
      'The form is not a gate; the function is. Validate input, check the session and the user’s right to this change at the top of every action, as line 8 does for blank text.',
    line: 8,
    focus: 'server',
    client: 'curl',
    items: [],
    input: '',
    action: 'idle',
    page: 'idle',
    todos: 4,
    cache: 'stale',
    alert: true,
    out: [...NOJS_DONE, C0, C1, C2, C3, N5],
  },
]
