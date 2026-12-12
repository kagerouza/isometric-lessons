import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * useActionState + useOptimistic in Next.js 16.5.1 (React 19.3). Built with `next build`, served
 * with `next start`, driven with playwright-core in headless Edge: a MutationObserver recorded every
 * distinct UI state (list items, button text and disabled, error text, input value) with a timestamp.
 * The listing leaves out imports, the State and Props types, the wait() helper, app/db.ts
 * (todos = ['buy milk']), app/page.tsx (<TodoForm todos={todos} />) and app/layout.tsx.
 * Timings are rounded: the optimistic state painted ~30 ms after the click, the result 1010–1060 ms after.
 * <action-id> replaces the build's action hash.
 */
export const code = `// app/actions.ts
'use server'
export async function addTodo(
  prev: State, form: FormData) {
  const text = String(form.get('text')).trim()
  await wait(1000)
  if (text.length < 3) return { error: 'Too short' }
  todos.push(text)
  console.log('saved:', text)
  revalidatePath('/')
  return { error: null }
}

// app/TodoForm.tsx
'use client'
export function TodoForm({ todos }: Props) {
  const [shown, addShown] = useOptimistic(todos,
    (list, t: string) => [...list, \`\${t} (saving)\`])
  const [state, run, isPending] = useActionState(
    async (prev: State, form: FormData) => {
      addShown(String(form.get('text')))
      return addTodo(prev, form)
    }, { error: null })
  return (
    <form action={run}>
      <ul>{shown.map(t => <li key={t}>{t}</li>)}</ul>
      <input name="text" />
      <button disabled={isPending}>
        {isPending ? 'Adding…' : 'Add'}
      </button>
      {state.error && <p>{state.error}</p>}
    </form>
  )
}`

export type Zone = 'ui' | 'hooks' | 'wire' | 'server'

export interface Item {
  /** Stable per text so a confirmed item keeps its block when the optimistic copy is replaced. */
  id: string
  text: string
  /** optimistic: painted before the server answered · ok: in the todos prop · gone: just rolled back */
  kind: 'ok' | 'optimistic'
}

export interface Packet {
  id: string
  label: string
  kind: 'req' | 'res'
}

export interface Step extends BaseStep {
  focus: Zone
  items: Item[]
  /** Length of the todos prop the server sent. */
  prop: number
  input: string
  pending: boolean
  error: string | null
  packet?: Packet
  action: 'idle' | 'run' | 'done'
  /** Length of todos in server memory. */
  todos: number
  /** Where an optimistic item was just removed (alert ring). */
  rolledBack?: boolean
}

const ok = (text: string): Item => ({ id: text, text, kind: 'ok' })
const opt = (text: string): Item => ({ id: text, text: `${text} (saving)`, kind: 'optimistic' })

const B1 = 'build · ┌ ○ /'
const A1 = 'browser · t≈0 ms · ul: buy milk | walk dog (saving)'
const A2 = 'browser · t≈0 ms · button: Adding… (disabled)'
const A3 = 'http · POST / · next-action: <action-id>'
const A4 = 'server · saved: walk dog'
const A5 = 'http · 200 text/x-component · x-action-revalidated: 1'
const A6 = 'browser · t≈1000 ms · ul: buy milk | walk dog'
const A7 = 'browser · t≈1000 ms · button: Add · input: ""'
const E1 = 'browser · t≈0 ms · ul: buy milk | walk dog | ok (saving)'
const E2 = 'http · 200 text/x-component · 1:{"error":"Too short"}'
const E3 = 'browser · t≈1000 ms · ul: buy milk | walk dog'
const E4 = 'browser · t≈1000 ms · p: Too short · input: ""'

const FIRST = [B1, A1, A2, A3, A4, A5, A6, A7]

export const steps: Step[] = [
  {
    title: 'Two hooks wrap the form',
    caption:
      'The page passes todos from the server. useOptimistic returns them unchanged for now, and useActionState returns the initial state { error: null }, a run function for the form, and isPending = false.',
    line: 16,
    focus: 'hooks',
    items: [ok('buy milk')],
    prop: 1,
    input: '',
    pending: false,
    error: null,
    action: 'idle',
    todos: 1,
    out: [B1],
  },
  {
    title: 'Submit calls run',
    caption:
      'Type "walk dog" and press Add. The form’s action is run, so React calls the wrapper inside a transition, with the previous state and the FormData.',
    line: 25,
    focus: 'ui',
    items: [ok('buy milk')],
    prop: 1,
    input: 'walk dog',
    pending: false,
    error: null,
    action: 'idle',
    todos: 1,
    out: [B1],
  },
  {
    title: 'The optimistic item paints first',
    caption:
      'addShown layers "walk dog (saving)" over the todos prop, and isPending turns true. Both show in the same paint, about 30 ms after the click, before any byte reached the server.',
    line: 21,
    focus: 'ui',
    items: [ok('buy milk'), opt('walk dog')],
    prop: 1,
    input: 'walk dog',
    pending: true,
    error: null,
    action: 'idle',
    todos: 1,
    out: [B1, A1, A2],
  },
  {
    title: 'Calling the action is a POST',
    caption:
      'addTodo(prev, form) on the client is a stub: it posts the arguments to the page’s URL with the action id in a Next-Action header and waits for the answer.',
    line: 22,
    focus: 'wire',
    items: [ok('buy milk'), opt('walk dog')],
    prop: 1,
    input: 'walk dog',
    pending: true,
    error: null,
    packet: { id: 'req-1', label: 'POST', kind: 'req' },
    action: 'idle',
    todos: 1,
    out: [B1, A1, A2, A3],
  },
  {
    title: 'The server takes a second',
    caption:
      'The deliberate wait(1000) stands in for a slow database. For that whole second the list shows the guess and the button stays disabled.',
    line: 6,
    focus: 'server',
    items: [ok('buy milk'), opt('walk dog')],
    prop: 1,
    input: 'walk dog',
    pending: true,
    error: null,
    action: 'run',
    todos: 1,
    out: [B1, A1, A2, A3],
  },
  {
    title: 'Valid: save and revalidate',
    caption: '"walk dog" passes the length check. The action pushes it, logs, and revalidates /, so its response will carry a new todos prop.',
    line: 10,
    focus: 'server',
    items: [ok('buy milk'), opt('walk dog')],
    prop: 1,
    input: 'walk dog',
    pending: true,
    error: null,
    action: 'run',
    todos: 2,
    out: [B1, A1, A2, A3, A4],
  },
  {
    title: 'One answer, two results',
    caption:
      'A single RSC response brings both: the return value { error: null } for useActionState and the re-rendered page with two todos.',
    line: 11,
    focus: 'wire',
    items: [ok('buy milk'), opt('walk dog')],
    prop: 1,
    input: 'walk dog',
    pending: true,
    error: null,
    packet: { id: 'res-1', label: 'RSC', kind: 'res' },
    action: 'done',
    todos: 2,
    out: [B1, A1, A2, A3, A4, A5],
  },
  {
    title: 'The transition ends',
    caption:
      'React commits everything at once: the new prop arrives, the optimistic layer is dropped, isPending is false and the form is reset. "walk dog" is now real, and nothing flickered in between.',
    line: 17,
    focus: 'hooks',
    items: [ok('buy milk'), ok('walk dog')],
    prop: 2,
    input: '',
    pending: false,
    error: null,
    action: 'idle',
    todos: 2,
    out: FIRST,
  },
  {
    title: 'Now submit "ok"',
    caption: 'Same path: "ok (saving)" appears at once and the button disables. The client can’t know yet that the server will refuse it.',
    line: 21,
    focus: 'ui',
    items: [ok('buy milk'), ok('walk dog'), opt('ok')],
    prop: 2,
    input: 'ok',
    pending: true,
    error: null,
    packet: { id: 'req-2', label: 'POST', kind: 'req' },
    action: 'idle',
    todos: 2,
    out: [...FIRST, E1],
  },
  {
    title: 'The server returns an error',
    caption:
      'Two characters fail the check, so the action returns { error } without pushing or revalidating. The response body is just that value: no new tree, no x-action-revalidated.',
    line: 7,
    focus: 'wire',
    items: [ok('buy milk'), ok('walk dog'), opt('ok')],
    prop: 2,
    input: 'ok',
    pending: true,
    error: null,
    packet: { id: 'res-2', label: '{error}', kind: 'res' },
    action: 'done',
    todos: 2,
    out: [...FIRST, E1, E2],
  },
  {
    title: 'Rolled back, error shown',
    caption:
      'The transition ends with the todos prop unchanged, so the optimistic item simply vanishes. state.error renders the message, and the input is empty: React reset the form even though the action failed.',
    line: 31,
    focus: 'ui',
    items: [ok('buy milk'), ok('walk dog')],
    prop: 2,
    input: '',
    pending: false,
    error: 'Too short',
    action: 'idle',
    todos: 2,
    rolledBack: true,
    out: [...FIRST, E1, E2, E3, E4],
  },
]
