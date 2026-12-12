import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * Request memoization. Built and served with Next.js 16.5.1 (`next build`, `next start`), then
 * `curl /u/1` twice. Imports and the Props type are left out of the listing. The app ran on another
 * port; the listing says localhost:3000. Server and http lines are copied verbatim.
 */
export const code = `// lib/user.ts
export const getUser = cache(async (id: string) => {
  console.log('getUser', id)
  return { id, name: 'Ada' }
})
export const getPlan = () =>
  fetch('http://localhost:3000/api/plan')
    .then((r) => r.json())

// app/api/plan/route.ts
let hits = 0
export async function GET() {
  console.log('GET /api/plan, hit', ++hits)
  return Response.json({ plan: 'pro' })
}

// app/u/[id]/layout.tsx
export default async function Layout(props: Props) {
  const user = await getUser((await props.params).id)
  const { plan } = await getPlan()
  console.log('layout', user.name, plan)
  return <section>{props.children}</section>
}

// app/u/[id]/page.tsx
async function Avatar({ id }: { id: string }) {
  const user = await getUser(id)
  console.log('Avatar', user.name)
  return <img alt={user.name} />
}
export default async function Page(props: Props) {
  const { id } = await props.params
  const user = await getUser(id)
  const { plan } = await getPlan()
  console.log('page', user.name, plan)
  return <Avatar id={id} />
}`

export type NodeId = 'layout' | 'page' | 'avatar'
/** idle: not rendering · render: rendering now · done: rendered for this request */
export type NodeState = 'idle' | 'render' | 'done'
export type MemoId = 'user' | 'plan'
/** run: computing now (a miss) · hit: handed back from the memo · stored: sitting in the memo · gone: memo discarded */
export type MemoState = 'run' | 'hit' | 'stored' | 'gone'

export interface MemoEntry {
  id: MemoId
  /** Which request's memo the entry belongs to (new request = new plates). */
  req: 1 | 2
  state: MemoState
}

export interface Request {
  id: 1 | 2
  state: 'live' | 'done'
}

export type ArrowEnd = NodeId | MemoId | 'handler'

export interface Step extends BaseStep {
  tree: Record<NodeId, NodeState>
  memo: MemoEntry[]
  /** The memo exists (a request is being rendered). */
  memoLive: boolean
  hits: number
  handlerRunning?: boolean
  requests: Request[]
  arrow?: { from: ArrowEnd; to: ArrowEnd; kind: 'run' | 'hit' | 'net' }
}

const BUILD = 'build · ƒ /u/[id]'
const U1 = 'server · getUser 1'
const H1 = 'server · GET /api/plan, hit 1'
const L = 'server · layout Ada pro'
const P = 'server · page Ada pro'
const A = 'server · Avatar Ada'
const OK = 'http · HTTP/1.1 200 OK'
const CC = 'http · Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate'
const H2 = 'server · GET /api/plan, hit 2'

const idle: Record<NodeId, NodeState> = { layout: 'idle', page: 'idle', avatar: 'idle' }
const R1 = (state: Request['state']): Request => ({ id: 1, state })
const R2 = (state: Request['state']): Request => ({ id: 2, state })
const m = (id: MemoId, req: 1 | 2, state: MemoState): MemoEntry => ({ id, req, state })

const REQ1 = [BUILD, U1, H1, L, P, A, OK, CC]

export const steps: Step[] = [
  {
    title: 'A dynamic route',
    caption:
      'The build marks /u/[id] with ƒ: no page was generated ahead of time, so every request renders the layout, the page and Avatar on the server.',
    line: 17,
    tree: idle,
    memo: [],
    memoLive: false,
    hits: 0,
    requests: [],
    out: [BUILD],
  },
  {
    title: 'Request 1 gets a fresh memo',
    caption:
      'GET /u/1 arrives. Before rendering, React sets up an empty memo for this render: a per-request store for cache() results and GET fetches.',
    line: 18,
    tree: { ...idle, layout: 'render' },
    memo: [],
    memoLive: true,
    hits: 0,
    requests: [R1('live')],
    out: [BUILD],
  },
  {
    title: 'First getUser call: a miss',
    caption:
      "The layout calls getUser('1'). Nothing is stored under that argument yet, so the function body runs and logs once. The memo keeps the promise it returned.",
    line: 19,
    tree: { ...idle, layout: 'render' },
    memo: [m('user', 1, 'run')],
    memoLive: true,
    hits: 0,
    requests: [R1('live')],
    arrow: { from: 'layout', to: 'user', kind: 'run' },
    out: [BUILD, U1],
  },
  {
    title: 'First fetch: the handler runs',
    caption:
      'getPlan() fetches /api/plan with GET. It is the first fetch of that URL in this render, so it really goes out: the route handler counts hit 1.',
    line: 20,
    tree: { ...idle, layout: 'render' },
    memo: [m('user', 1, 'stored'), m('plan', 1, 'run')],
    memoLive: true,
    hits: 1,
    handlerRunning: true,
    requests: [R1('live')],
    arrow: { from: 'plan', to: 'handler', kind: 'net' },
    out: [BUILD, U1, H1],
  },
  {
    title: 'The layout has its data',
    caption: 'Both results are now in the memo. The layout logs and renders its section around the page.',
    line: 21,
    tree: { ...idle, layout: 'done', page: 'render' },
    memo: [m('user', 1, 'stored'), m('plan', 1, 'stored')],
    memoLive: true,
    hits: 1,
    requests: [R1('live')],
    out: [BUILD, U1, H1, L],
  },
  {
    title: 'The page asks again: a hit',
    caption:
      "The page calls getUser('1') with the same argument and gets the stored promise back. The body does not run, so no second 'getUser 1' line.",
    line: 33,
    tree: { ...idle, layout: 'done', page: 'render' },
    memo: [m('user', 1, 'hit'), m('plan', 1, 'stored')],
    memoLive: true,
    hits: 1,
    requests: [R1('live')],
    arrow: { from: 'user', to: 'page', kind: 'hit' },
    out: [BUILD, U1, H1, L],
  },
  {
    title: 'The same fetch is deduped',
    caption:
      'getPlan() fires the same GET to the same URL. Next hands back the memoized response, the handler is not called, and its counter stays at 1.',
    line: 35,
    tree: { ...idle, layout: 'done', page: 'render' },
    memo: [m('user', 1, 'stored'), m('plan', 1, 'hit')],
    memoLive: true,
    hits: 1,
    requests: [R1('live')],
    arrow: { from: 'plan', to: 'page', kind: 'hit' },
    out: [BUILD, U1, H1, L, P],
  },
  {
    title: 'A nested component, still one call',
    caption:
      'Avatar gets only an id and loads the user itself, without prop drilling. It is another hit. Three components asked; getUser ran once.',
    line: 28,
    tree: { layout: 'done', page: 'done', avatar: 'render' },
    memo: [m('user', 1, 'hit'), m('plan', 1, 'stored')],
    memoLive: true,
    hits: 1,
    requests: [R1('live')],
    arrow: { from: 'user', to: 'avatar', kind: 'hit' },
    out: [BUILD, U1, H1, L, P, A],
  },
  {
    title: 'The response ends the memo',
    caption:
      'The HTML is sent with 200 and a no-store Cache-Control. The render is over, and its memo is thrown away with it. Nothing is kept for the next visitor.',
    tree: { layout: 'done', page: 'done', avatar: 'done' },
    memo: [m('user', 1, 'gone'), m('plan', 1, 'gone')],
    memoLive: false,
    hits: 1,
    requests: [R1('done')],
    out: REQ1,
  },
  {
    title: 'Request 2: a miss again',
    caption:
      "The same URL a second later. This render starts with a new, empty memo, so getUser('1') runs again and logs again. Same argument, different request.",
    line: 19,
    tree: { ...idle, layout: 'render' },
    memo: [m('user', 2, 'run')],
    memoLive: true,
    hits: 1,
    requests: [R1('done'), R2('live')],
    arrow: { from: 'layout', to: 'user', kind: 'run' },
    out: [...REQ1, U1],
  },
  {
    title: 'The handler counts hit 2',
    caption:
      'The fetch is a miss in the new memo too, so the handler runs: hit 2. Memoization saves calls inside one render; it is not a cache between requests.',
    line: 20,
    tree: { ...idle, layout: 'render' },
    memo: [m('user', 2, 'stored'), m('plan', 2, 'run')],
    memoLive: true,
    hits: 2,
    handlerRunning: true,
    requests: [R1('done'), R2('live')],
    arrow: { from: 'plan', to: 'handler', kind: 'net' },
    out: [...REQ1, U1, H2],
  },
  {
    title: 'Same savings, every request',
    caption:
      'The page and Avatar hit the new memo exactly as before. Each request pays for one getUser and one fetch, however many components ask.',
    tree: { layout: 'done', page: 'done', avatar: 'done' },
    memo: [m('user', 2, 'gone'), m('plan', 2, 'gone')],
    memoLive: false,
    hits: 2,
    requests: [R1('done'), R2('done')],
    out: [...REQ1, U1, H2, L, P, A, OK],
  },
]
