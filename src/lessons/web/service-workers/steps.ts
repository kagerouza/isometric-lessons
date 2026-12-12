import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-web.mjs service-workers.html` (served over http://localhost with a
 * fresh browser profile, so this is always a first visit; sw.js is the data-file block, served at /sw.js). Output
 * copied verbatim; the same order over repeated runs: clients.claim() makes the page controlled while the worker is
 * still activating, so "controlled: true" comes before "state: activated".
 */
export const code = `<script type="text/plain" data-file="sw.js">
  oninstall = (e) => e.waitUntil(
    caches.open('v1').then((cache) =>
      cache.put('/note', new Response('cached'))))
  onactivate = (e) => e.waitUntil(clients.claim())
  onfetch = (e) => {
    const { pathname } = new URL(e.request.url)
    if (pathname === '/hello')
      return e.respondWith(new Response('from sw'))
    e.respondWith(caches.match(pathname)
      .then((hit) => hit ?? fetch(e.request)))
  }
</script>
<script>
  const sw = navigator.serviceWorker
  console.log('controlled:', !!sw.controller)
  sw.register('/sw.js').then((reg) => {
    const worker = reg.installing
    worker.onstatechange = () =>
      console.log('state:', worker.state)
  })
  sw.oncontrollerchange = async () => {
    console.log('controlled:', !!sw.controller)
    for (const p of ['/hello', '/note', '/nope']) {
      const res = await fetch(p)
      const body = (await res.text()) || '-'
      console.log(p, res.status, body)
    }
    done()
  }
</script>`

/** The worker's lifecycle states, in order. */
export const LIFE = ['installing', 'installed', 'activating', 'activated'] as const

export type Where = 'page' | 'sw' | 'server'

export interface Request {
  /** Stable id, so the block flies between zones. */
  id: string
  label: string
  at: Where
  /** going: a request in focus; ok: a response coming back; miss: a 404 coming back. */
  state: 'going' | 'ok' | 'miss'
}

export interface Step extends BaseStep {
  /** The service worker exists (registered). */
  sw: boolean
  /** Index into LIFE of the current state; -1 before registration. */
  life: number
  /** navigator.serviceWorker.controller is set. */
  controlled: boolean
  /** The worker script, shown in the lane where it arrived from the server (only while registering). */
  script?: Where
  /** The cache holds /note; 'hit' when this step reads it. */
  cache: 'empty' | 'stored' | 'hit'
  /** The request or response in flight this step. */
  request?: Request
  /** Finished fetches, as the page logged them. */
  done: { id: string; label: string; ok: boolean }[]
  /** The zone this step is about. */
  focus?: Where | 'cache' | 'life'
}

const L = [
  'log · controlled: false',
  'log · state: installed',
  'log · state: activating',
  'log · controlled: true',
  'log · state: activated',
  'log · /hello 200 from sw',
  'log · /note 200 cached',
  'log · /nope 404 -',
]
const upto = (n: number) => L.slice(0, n)
const BASE = { sw: true, controlled: true, cache: 'stored' as const, life: 3 }
const HELLO = { id: 'hello', label: '/hello from sw', ok: true }
const NOTE = { id: 'note', label: '/note cached', ok: true }
const NOPE = { id: 'nope', label: '/nope 404', ok: false }

export const steps: Step[] = [
  {
    title: 'A first visit is not controlled',
    caption:
      'On a first visit no service worker exists for this origin yet, so the page loaded straight from the network. navigator.serviceWorker.controller is null.',
    line: 16,
    sw: false,
    life: -1,
    controlled: false,
    cache: 'empty',
    done: [],
    focus: 'page',
    out: upto(1),
  },
  {
    title: 'register() fetches sw.js',
    caption:
      'register downloads /sw.js and starts it in its own thread, separate from the page. Its first state is installing, and its install handler runs now.',
    line: 17,
    sw: true,
    life: 0,
    controlled: false,
    script: 'sw',
    cache: 'empty',
    done: [],
    focus: 'life',
    out: upto(1),
  },
  {
    title: 'install fills the cache',
    caption:
      'The install handler puts a response for /note into cache v1. waitUntil keeps the worker in installing until that promise settles; if it rejected, the install would fail.',
    line: 4,
    sw: true,
    life: 0,
    controlled: false,
    cache: 'stored',
    done: [],
    focus: 'cache',
    out: upto(1),
  },
  {
    title: 'installed',
    caption:
      'Install succeeded. With no older worker controlling any page, nothing has to wait, so the worker moves straight on. Had an old one been in charge, it would wait here.',
    line: 20,
    sw: true,
    life: 1,
    controlled: false,
    cache: 'stored',
    done: [],
    focus: 'life',
    out: upto(2),
  },
  {
    title: 'activating',
    caption: 'activate runs next: the place to delete old caches. This handler calls clients.claim() instead.',
    line: 20,
    sw: true,
    life: 2,
    controlled: false,
    cache: 'stored',
    done: [],
    focus: 'life',
    out: upto(3),
  },
  {
    title: 'clients.claim() takes the page',
    caption:
      'Normally a page keeps the controller it loaded with: none, until the next reload. claim() makes the new worker take over open pages now, and each one fires controllerchange.',
    line: 5,
    sw: true,
    life: 2,
    controlled: true,
    cache: 'stored',
    done: [],
    focus: 'sw',
    out: upto(3),
  },
  {
    title: 'controlled: true',
    caption:
      'The page now has a controller, while the worker is still activating. From here on, every fetch the page makes goes through the worker first.',
    line: 23,
    sw: true,
    life: 2,
    controlled: true,
    cache: 'stored',
    done: [],
    focus: 'page',
    out: upto(4),
  },
  {
    title: 'activated',
    caption: 'The activate handler’s promise settles, and the worker reaches its final state. It will now handle fetch events until a newer version replaces it.',
    line: 20,
    ...BASE,
    done: [],
    focus: 'life',
    out: upto(5),
  },
  {
    title: '/hello never reaches the network',
    caption:
      'fetch("/hello") becomes a fetch event in the worker. respondWith hands back a Response the worker made itself. The server has no /hello, and is never asked.',
    line: 9,
    ...BASE,
    request: { id: 'hello', label: '/hello', at: 'sw', state: 'going' },
    done: [],
    focus: 'sw',
    out: upto(5),
  },
  {
    title: 'The page gets 200 from sw',
    caption: 'To the page it looks like any response: status 200, body "from sw". Nothing tells it the network was skipped.',
    line: 27,
    ...BASE,
    done: [HELLO],
    focus: 'page',
    out: upto(6),
  },
  {
    title: '/note comes from the cache',
    caption:
      'For other paths the worker tries caches.match first. /note was stored during install, so the cached copy is returned. This is how a page keeps working offline.',
    line: 10,
    ...BASE,
    cache: 'hit',
    request: { id: 'note', label: '/note', at: 'sw', state: 'ok' },
    done: [HELLO],
    focus: 'cache',
    out: upto(7),
  },
  {
    title: '/nope falls through to the server',
    caption:
      'No cache entry, so the worker calls fetch itself and passes the real network response on: a 404 from the server. A service worker can answer, rewrite or pass along anything.',
    line: 11,
    ...BASE,
    request: { id: 'nope', label: '/nope', at: 'server', state: 'miss' },
    done: [HELLO, NOTE],
    focus: 'server',
    out: upto(8),
  },
  {
    title: 'A proxy that lives in the browser',
    caption:
      'Register, install, activate, then control: after that the worker sits between the page and the network for every request in its scope, even when the page is closed and reopened.',
    ...BASE,
    done: [HELLO, NOTE, NOPE],
    out: upto(8),
  },
]
