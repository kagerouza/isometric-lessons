import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 (`node scripts/check-vue-lesson.mjs src/lessons/vue/ssr-and-hydration`). Output copied
 * verbatim; identical over three runs. Server and "browser" share one Node process and one jsdom page here, so the
 * browser part sees the server's module state; the captions say what a real browser would see. Vue's hydration
 * warnings print their first line only.
 */
export const code = `import { createSSRApp, ref, onMounted } from 'vue'
import { renderToString } from 'vue/server-renderer'

// Module state: one copy per server process.
const visits = ref(0)

const Page = (user) => ({
  setup() {
    visits.value++
    const label = ref('server')
    onMounted(() => console.log('mounted', user))
    return { user, visits, label }
  },
  template: \`<p>{{ user }} · visit {{ visits }}
    <button @click="label = 'clicked'">
    {{ label }}</button></p>\`,
})

// Two requests, a fresh app for each.
const ssr = (u) =>
  renderToString(createSSRApp(Page(u)))
const a = await ssr('Ana')
const b = await ssr('Ben')
console.log(a)
console.log(b)

// The browser receives b's HTML, then hydrates.
document.querySelector('#app').innerHTML = b
const btn = document.querySelector('button')
createSSRApp(Page('Ben')).mount('#app')

await click('button')
console.log(html())
console.log('same button:',
  btn === document.querySelector('button'))`

/**
 * A plate in the scene. focus: the call running now · held: state or HTML at rest · ok: hydrated, interactive, as it
 * should be · cost: leaked between requests, mismatched · idle: static HTML with no handlers yet.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the render or call running now. */
  left: Plate[]
  /** Module state: the visits ref, one per process. */
  mid: Plate[]
  /** The page: the HTML strings sent, then the DOM in the browser. */
  right: Plate[]
}

const OUT = [
  '<p>Ana · visit 1 <button>server</button></p>',
  '<p>Ben · visit 2 <button>server</button></p>',
  'warn · [Vue warn]: Hydration text mismatch in <p>',
  'error · Hydration completed but contains mismatches.',
  'mounted Ben',
  '<p>Ben · visit 3 <button>clicked</button></p>',
  'same button: true',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string, alert = false) => p('l-stmt', label, 'focus', alert)
const visits = (n: number, state: Plate['state'] = 'held', alert = false) => p('m-visits', `visits = ${n}`, state, alert)
const htmlA = (state: Plate['state'] = 'held') => p('r-a', 'Ana · visit 1', state)
const htmlB = (state: Plate['state'] = 'held', alert = false) => p('r-b', 'Ben · visit 2', state, alert)

export const steps: Step[] = [
  {
    title: 'State made once per process',
    caption:
      'visits is created when the server first imports this file. A server process stays up for thousands of requests, so this one ref is shared by all of them.',
    line: 5,
    left: [stmt('ref(0) on load')],
    mid: [visits(0, 'focus')],
    right: [],
    out: [],
  },
  {
    title: 'setup runs on the server',
    caption:
      'renderToString runs setup and the render, nothing else. onMounted is registered but never runs there: there is no DOM to mount. Code in setup must work on both sides.',
    line: 9,
    left: [stmt('setup()')],
    mid: [visits(0)],
    right: [],
    out: [],
  },
  {
    title: 'Request one: Ana',
    caption: 'Each request gets a fresh app from createSSRApp, so its own component instances. setup bumps visits to 1 and the HTML says visit 1.',
    line: 22,
    left: [stmt("ssr('Ana')")],
    mid: [visits(1, 'ok')],
    right: [htmlA('ok')],
    out: [],
  },
  {
    title: 'Request two sees request one',
    caption:
      'Ben’s request gets a new app, but visits lives in the module, not the app. It is already 1, so Ben’s page says visit 2. Swap a counter for a user object and you leak someone’s data.',
    line: 23,
    left: [stmt("ssr('Ben')")],
    mid: [visits(2, 'cost', true)],
    right: [htmlA(), htmlB('cost')],
    out: [],
  },
  {
    title: 'Two plain strings',
    caption:
      'renderToString gives HTML with no listeners and no state. The button says server and does nothing yet; on a real site the user can already read the page.',
    line: 25,
    left: [stmt('console.log')],
    mid: [visits(2, 'cost')],
    right: [htmlA('idle'), htmlB('idle')],
    out: upTo(2),
  },
  {
    title: 'The browser gets the HTML',
    caption: 'The page arrives as Ben’s HTML. btn keeps a handle on the server-rendered button so we can check it later.',
    line: 28,
    left: [stmt('innerHTML = b')],
    mid: [visits(2)],
    right: [htmlB('idle'), p('r-btn', 'button: server', 'idle')],
    out: upTo(2),
  },
  {
    title: 'Hydration finds a mismatch',
    caption:
      'Hydrating runs setup again in the browser and walks the existing DOM instead of creating it. Here visits became 3; a real browser starts from 0 and says 1. Either way the text differs: Vue warns and patches it to the client’s value.',
    line: 30,
    left: [stmt('mount (hydrate)', true)],
    mid: [visits(3, 'cost')],
    right: [p('r-b', 'text: visit 3', 'cost', true), p('r-btn', 'button: server', 'ok')],
    out: upTo(5),
  },
  {
    title: 'Now it is interactive',
    caption:
      'Hydration attached the click listener and onMounted ran, in the browser only. The click changes label, and the button says clicked.',
    line: 32,
    left: [stmt("click('button')")],
    mid: [visits(3)],
    right: [p('r-b', 'text: visit 3', 'held'), p('r-btn', 'button: clicked', 'ok')],
    out: upTo(6),
  },
  {
    title: 'The same DOM node',
    caption:
      'The button is the one the server sent: hydration adopts nodes, it doesn’t rebuild them. That is why the HTML must match what the client would render, and why the state has to come from the server.',
    line: 34,
    left: [stmt('btn === button')],
    mid: [visits(3)],
    right: [p('r-b', 'text: visit 3', 'held'), p('r-btn', 'button: clicked', 'ok')],
    out: OUT,
  },
]
