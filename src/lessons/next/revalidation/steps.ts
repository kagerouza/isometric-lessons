import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Three files of one app (plus a plain root layout; next.config.ts has cacheComponents: true), built with
 * `next build` and served with `next start` (Next.js 16.5.1). Imports from 'next/cache' and './posts' are left
 * out of the listing. A Node script sent the GET/POST requests with fetch, 400 ms apart; headless Edge
 * (playwright-core) opened / and clicked "add". Output copied verbatim except: the action id is <action-id>,
 * route-table spacing is condensed, and the action response is summarised as its content type plus the posts
 * text it carries. `db` lives on globalThis because the route handler and the page are separate bundles with
 * their own copies of a module-level variable.
 */
export const code = `// app/posts.ts
const g = globalThis as { db?: { v: number } }
export const db = (g.db ??= { v: 1 })
export async function getPosts() {
  'use cache'
  cacheTag('posts')
  console.log('run getPosts, db v' + db.v)
  return 'posts v' + db.v
}

// app/write/route.ts
export async function POST(req: Request) {
  const how = new URL(req.url).searchParams.get('how')
  db.v++
  if (how === 'tag') revalidateTag('posts', 'max')
  if (how === 'path') revalidatePath('/')
  return Response.json({ v: db.v })
}

// app/page.tsx
export default async function Page() {
  async function addPost() {
    'use server'
    db.v++
    updateTag('posts')
  }
  return (
    <form action={addPost}>
      <p>{await getPosts()}</p><button>add</button>
    </form>
  )
}`

/** new: just rendered/stored · fresh: cached · hit: served now · stale: marked stale, still served · gone: expired */
export type EntryState = 'new' | 'fresh' | 'hit' | 'stale' | 'regen' | 'gone'

export interface Entry {
  state: EntryState
  /** db version baked into the entry. */
  v: number
}

export interface Req {
  id: string
  label: string
  res: string
  /** Who is asking: another visitor (curl) or the browser that clicked. */
  who: 'visitor' | 'browser' | 'webhook'
}

export interface Step extends BaseStep {
  /** The caller running now. */
  caller?: 'write' | 'action' | 'build'
  /** getPosts body running now. */
  running?: boolean
  db: number
  /** The prerendered page "/" (HTML + RSC payload). */
  page: Entry
  /** The getPosts() entry. */
  fn: Entry
  /** Tag state as the cache handler records it. */
  tag?: string
  req?: Req
}

const B1 = 'build · run getPosts, db v1'
const B2 = 'build · ┌ ○ /  15m  1y'
const H1 = 'http · GET / → 200 · x-nextjs-cache: HIT · posts v1'
const P1 = 'http · POST /write?how=tag → 200 {"v":2}'
const H2 = 'http · GET / → 200 · x-nextjs-cache: STALE · posts v1'
const S2 = 'server · run getPosts, db v2'
const H3 = 'http · GET / → 200 · x-nextjs-cache: HIT · posts v2'
const P2 = 'http · POST /write?how=path → 200 {"v":3}'
const S3 = 'server · run getPosts, db v3'
const H4 = 'http · GET / → 200 · x-nextjs-cache: MISS · posts v3'
const W1 = 'browser · page shows posts v3'
const W2 = 'browser · POST / · next-action: <action-id>'
const S4 = 'server · run getPosts, db v4'
const A1 = 'http · 200 text/x-component · carries posts v4'
const W3 = 'browser · page shows posts v4'
const H5 = 'http · GET / → 200 · x-nextjs-cache: MISS · posts v4'

const e = (state: EntryState, v: number): Entry => ({ state, v })

const O1 = [B1, B2]
const O2 = [...O1, H1]
const O3 = [...O2, P1]
const O4 = [...O3, H2, S2]
const O5 = [...O4, H3]
const O6 = [...O5, P2]
const O7 = [...O6, S3, H4]
const O8 = [...O7, W1]
const O9 = [...O8, W2]
const O10 = [...O9, S4, A1, W3]
const O11 = [...O10, H5]

export const steps: Step[] = [
  {
    title: 'The build fills two entries',
    caption:
      "next build prerenders /. getPosts runs and cacheTag('posts') labels its entry. The prerendered page is a second entry, and it inherits the tags of every cache used inside it.",
    line: 6,
    caller: 'build',
    running: true,
    db: 1,
    page: e('new', 1),
    fn: e('new', 1),
    out: O1,
  },
  {
    title: 'Visitors get the stored page',
    caption: 'GET / is answered from the route cache: x-nextjs-cache: HIT. Nothing renders and getPosts doesn’t run.',
    line: 29,
    db: 1,
    page: e('hit', 1),
    fn: e('fresh', 1),
    req: { id: 'g1', label: 'GET /', res: 'HIT · v1', who: 'visitor' },
    out: O2,
  },
  {
    title: "revalidateTag('posts', 'max')",
    caption:
      "The route handler bumps the db to v2 and marks the tag stale. In Next 16 the second argument is required: 'max' lets stale content be served for up to a year while it refreshes. Nothing re-runs yet.",
    line: 15,
    caller: 'write',
    db: 2,
    page: e('stale', 1),
    fn: e('stale', 1),
    tag: 'posts: stale',
    req: { id: 'p1', label: 'POST ?how=tag', res: '{"v":2}', who: 'webhook' },
    out: O3,
  },
  {
    title: 'The next visitor still sees v1',
    caption:
      'Stale-while-revalidate: GET / gets the old page at once, marked x-nextjs-cache: STALE. That request also starts a background render, and getPosts runs with db v2.',
    line: 7,
    running: true,
    db: 2,
    page: e('regen', 1),
    fn: e('regen', 1),
    tag: 'posts: stale',
    req: { id: 'g2', label: 'GET /', res: 'STALE · v1', who: 'visitor' },
    out: O4,
  },
  {
    title: 'The one after sees v2',
    caption: 'The background render replaced both entries. From now on it’s a HIT again, with the new data.',
    line: 29,
    db: 2,
    page: e('hit', 2),
    fn: e('fresh', 2),
    req: { id: 'g3', label: 'GET /', res: 'HIT · v2', who: 'visitor' },
    out: O5,
  },
  {
    title: "revalidatePath('/')",
    caption:
      'Now the db goes to v3 and the handler invalidates a path instead of a tag. Everything rendered for / is expired, including the getPosts entry filled during that render. Nothing stale may be served.',
    line: 16,
    caller: 'write',
    db: 3,
    page: e('gone', 2),
    fn: e('gone', 2),
    tag: 'path /: expired',
    req: { id: 'p2', label: 'POST ?how=path', res: '{"v":3}', who: 'webhook' },
    out: O6,
  },
  {
    title: 'So the next visitor waits',
    caption: 'GET / is a MISS: the page renders during the request, getPosts runs with db v3, and this visitor already gets v3.',
    line: 7,
    running: true,
    db: 3,
    page: e('new', 3),
    fn: e('new', 3),
    req: { id: 'g4', label: 'GET /', res: 'MISS · v3', who: 'visitor' },
    out: O7,
  },
  {
    title: 'A browser opens the page',
    caption: 'Headless Edge loads / from the route cache and shows posts v3, with the add button bound to the addPost Server Action.',
    line: 28,
    db: 3,
    page: e('hit', 3),
    fn: e('fresh', 3),
    req: { id: 'b1', label: 'open /', res: 'shows v3', who: 'browser' },
    out: O8,
  },
  {
    title: "Click: updateTag('posts')",
    caption:
      'The click POSTs to / with a next-action header. addPost bumps the db to v4 and calls updateTag, which expires the tag at once: no stale window at all.',
    line: 25,
    caller: 'action',
    db: 4,
    page: e('gone', 3),
    fn: e('gone', 3),
    tag: 'posts: expired',
    req: { id: 'b2', label: 'click add', res: '…', who: 'browser' },
    out: O9,
  },
  {
    title: 'Read your own write',
    caption:
      'Because updateTag ran in a Server Action, Next re-renders the current page inside the same response. getPosts runs with v4, and the RSC payload carries posts v4 back. The clicker sees their change immediately.',
    line: 29,
    caller: 'action',
    running: true,
    db: 4,
    page: e('gone', 3),
    fn: e('new', 4),
    req: { id: 'b3', label: 'click add', res: 'shows v4', who: 'browser' },
    out: O10,
  },
  {
    title: 'Other visitors get v4 too',
    caption:
      'The page entry was expired, so the next GET / is a MISS and renders. But getPosts doesn’t run: the action’s render already stored a fresh v4 entry, and this render hits it.',
    line: 21,
    db: 4,
    page: e('new', 4),
    fn: e('hit', 4),
    req: { id: 'g5', label: 'GET /', res: 'MISS · v4', who: 'visitor' },
    out: O11,
  },
  {
    title: 'Which one to call',
    caption:
      "In a Server Action whose user must see the change: updateTag (it throws anywhere else). From a webhook or route handler: revalidateTag(tag, 'max'), or { expire: 0 } to block. revalidatePath when you think in URLs, not data.",
    line: 25,
    db: 4,
    page: e('fresh', 4),
    fn: e('fresh', 4),
    out: O11,
  },
]
