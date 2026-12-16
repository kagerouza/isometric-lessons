import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/server-routes`):
 * production build, Node server. Output copied verbatim; identical over three runs.
 * The middleware tells network from in-process requests by whether the request has a socket with a remote port.
 * The 404 bodies are JSON; the driver prints statusMessage so the console stays one line per response.
 */
export const code = `// @file: server/middleware/log.ts
export default defineEventHandler((event) => {
  const s = event.node.req.socket
  console.log(event.method, event.path,
    s?.remotePort ? 'network' : 'in-process')
})

// @file: server/api/users/[id].get.ts
export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  if (id === '0') throw createError({
    statusCode: 404,
    statusMessage: 'No such user',
  })
  return { id, name: 'Ana' }
})

// @file: server/api/users.post.ts
export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  return { created: body.name }
})

// @file: app/pages/index.vue
<script setup lang="ts">
const user = await $fetch('/api/users/7')
</script>
<template><p>{{ user.name }}</p></template>

// @file: run.js
const show = async (res) => {
  const body = await res.json()
  console.log(res.status,
    body.statusMessage ?? JSON.stringify(body))
}
await show(await http('/api/users/7'))
await show(await http('/api/users/0'))
await show(await http('/api/users', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ name: 'Ben' }),
}))
await show(await http('/api/users'))
await page('/')`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the request or handler in play now · held: a route at rest · ok: matched and answered ·
 * cost: no match, an error status · idle: not involved.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The request coming in. */
  request: Plate[]
  /** Server middleware and API routes, built from server/. */
  routes: Plate[]
  /** What the handler sent back. */
  response: Plate[]
}

const OUT = [
  'server · GET /api/users/7 network',
  '200 {"id":"7","name":"Ana"}',
  'server · GET /api/users/0 network',
  '404 No such user',
  'server · POST /api/users network',
  '200 {"created":"Ben"}',
  'server · GET /api/users network',
  '404 Page not found: /api/users',
  'server · GET / network',
  'server · GET /api/users/7 in-process',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })

export const steps: Step[] = [
  {
    title: 'Files under server/ are endpoints',
    caption:
      'Nitro, Nuxt’s server, turns server/api files into routes: the path is the URL, [id] is a parameter and .get or .post limits the method. Each file exports one handler.',
    line: at('// @file: server/api/users/[id].get.ts'),
    request: [],
    routes: [p('t-mw', 'middleware: all', 'held'), p('t-id', 'GET users/:id', 'focus'), p('t-post', 'POST users', 'focus')],
    response: [],
    out: [],
  },
  {
    title: 'Middleware runs on every request',
    caption:
      'A file in server/middleware runs before any route, for every request: API calls, pages, assets. It returns nothing, so the request goes on to its route.',
    line: at('// @file: server/middleware/log.ts'),
    request: [],
    routes: [p('t-mw', 'middleware: all', 'focus'), p('t-id', 'GET users/:id', 'held'), p('t-post', 'POST users', 'held')],
    response: [],
    out: [],
  },
  {
    title: 'A request arrives',
    caption:
      'GET /api/users/7 comes in over the network. The middleware logs it first and sees a real socket.',
    line: at('await show(await http(\'/api/users/7\'))'),
    request: [p('q-req', 'GET users/7', 'focus')],
    routes: [p('t-mw', 'middleware: all', 'focus'), p('t-id', 'GET users/:id', 'held'), p('t-post', 'POST users', 'held')],
    response: [],
    out: upTo(1),
  },
  {
    title: 'Return a value, get JSON',
    caption:
      'The [id].get route matches; getRouterParam reads 7. The handler returns a plain object and Nitro sends it as JSON with status 200: no res.json, no headers to set.',
    line: at('return { id, name: \'Ana\' }'),
    request: [p('q-req', 'GET users/7', 'focus')],
    routes: [p('t-mw', 'middleware: all', 'held'), p('t-id', 'GET users/:id', 'ok'), p('t-post', 'POST users', 'held')],
    response: [p('r-ana', '200 Ana', 'ok')],
    out: upTo(2),
  },
  {
    title: 'createError sets the status',
    caption:
      'For id 0 the handler throws createError. Nitro turns it into a 404 response with statusMessage in a JSON body, so the client gets a real status, not a 200 with an error inside.',
    line: at('statusMessage: \'No such user\''),
    request: [p('q-req', 'GET users/0', 'focus')],
    routes: [p('t-mw', 'middleware: all', 'held'), p('t-id', 'GET users/:id', 'cost'), p('t-post', 'POST users', 'held')],
    response: [p('r-404', '404 no user', 'cost')],
    out: upTo(4),
  },
  {
    title: 'POST reads the body',
    caption:
      'users.post.ts answers only POST /api/users. readBody parses the JSON the client sent; the handler returns what it created.',
    line: at('const body = await readBody(event)'),
    request: [p('q-req', 'POST users', 'focus')],
    routes: [p('t-mw', 'middleware: all', 'held'), p('t-id', 'GET users/:id', 'held'), p('t-post', 'POST users', 'ok')],
    response: [p('r-404', '404 no user', 'held'), p('r-ben', '200 created Ben', 'ok')],
    out: upTo(6),
  },
  {
    title: 'The method is part of the route',
    caption:
      'GET /api/users matches no route: the only file for that path is .post. The request falls through to the page router, which has no such page either, so it is a 404.',
    line: at('await show(await http(\'/api/users\'))'),
    request: [p('q-req', 'GET users', 'focus', true)],
    routes: [p('t-mw', 'middleware: all', 'held'), p('t-id', 'GET users/:id', 'held'), p('t-post', 'POST users', 'held', true)],
    response: [p('r-ben', '200 created Ben', 'held'), p('r-miss', '404 Not found', 'cost', true)],
    out: upTo(8),
  },
  {
    title: 'A page request is a request too',
    caption:
      'Requesting / goes through the same middleware: pages are served by the same Nitro server. Rendering it runs the page’s setup on the server.',
    line: at('await page(\'/\')'),
    request: [p('q-req', 'GET /', 'focus')],
    routes: [p('t-mw', 'middleware: all', 'focus'), p('t-id', 'GET users/:id', 'held'), p('t-post', 'POST users', 'held')],
    response: [],
    out: upTo(9),
  },
  {
    title: 'Server-side $fetch skips the network',
    caption:
      '$fetch in setup calls /api/users/7 while the page renders on the server. Nitro calls the handler directly: the middleware runs, but there is no socket, no HTTP and no port.',
    line: at('const user = await $fetch(\'/api/users/7\')'),
    request: [p('q-req', '$fetch users/7', 'ok')],
    routes: [p('t-mw', 'middleware: all', 'ok'), p('t-id', 'GET users/:id', 'ok'), p('t-post', 'POST users', 'held')],
    response: [p('r-inproc', 'in-process call', 'ok')],
    out: OUT,
  },
  {
    title: 'One server for pages and API',
    caption:
      'The page renders Ana from that direct call. Pages and API routes are one Nitro app: same middleware, same deploy, and calls from the server to its own API cost a function call.',
    line: at('<template><p>{{ user.name }}</p></template>'),
    request: [],
    routes: [p('t-mw', 'middleware: all', 'ok'), p('t-id', 'GET users/:id', 'ok'), p('t-post', 'POST users', 'ok')],
    response: [p('r-ana', '200 Ana', 'ok'), p('r-404', '404 no user', 'held'), p('r-ben', '200 created Ben', 'ok'), p('r-inproc', 'in-process call', 'ok')],
    out: OUT,
  },
]
