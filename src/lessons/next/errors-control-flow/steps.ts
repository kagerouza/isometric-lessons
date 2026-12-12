import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * Errors and control flow. Each `// app/…` section was saved as its own file (imports from
 * next/navigation and next/server and the Props type aliases left out) next to a root layout, built
 * with `next build` and served with `next start` (Next.js 16.5.1). http lines from curl, browser lines
 * from headless Edge (playwright-core), server lines from the `next start` log. The error digest
 * differs per error and build, so it is shown as `<digest>`. Step 6 uses a variant page shown in its caption.
 */
export const code = `// app/posts/[id]/page.tsx
export default async function Post(p: Props) {
  const { id } = await p.params
  if (id === 'old') redirect('/posts/1')
  if (id !== '1') notFound()
  console.log('rendering post', id)
  return <h1>Post {id}</h1>
}

// app/posts/not-found.tsx
export default function NotFound() {
  return <h1>No such post</h1>
}

// app/dash/layout.tsx
export default function Dash({ children }: Props) {
  return <section><nav>Menu</nav>{children}</section>
}

// app/dash/stats/page.tsx
export default async function Stats() {
  await connection()
  throw new Error('db password wrong')
}

// app/dash/stats/error.tsx
'use client'
export default function StatsError({ error }: Props) {
  const { message, digest } = error
  return <p>Stats failed: {message} ({digest})</p>
}`

export type NodeId = 'root' | 'posts' | 'id' | 'dash' | 'stats'
/** idle · render: rendering now · sent: delivered to the browser · dynamic: rendered per request */
export type State = 'idle' | 'render' | 'sent' | 'dynamic'
export type ThrownAt = 'id' | 'stats' | 'notfound' | 'error' | 'top'

export interface Step extends BaseStep {
  focus?: 'tree' | 'notfound' | 'error' | 'response'
  nodes: Partial<Record<NodeId, State>>
  /** A value thrown during render and where it is now. */
  thrown?: { id: string; label: string; at: ThrownAt; swallowed?: boolean }
  /** The response status, and what the page shows. */
  status?: string
  screen?: string
  /** A real error (not control flow) is in flight. */
  alert?: boolean
}

const idle: Step['nodes'] = { root: 'idle', posts: 'idle', id: 'idle', dash: 'idle', stats: 'idle' }

const R1 = 'server · rendering post 1'
const G1 = 'http · GET /posts/1 200 OK'
const O1 = 'http · GET /posts/old 307 Temporary Redirect'
const O2 = 'http · location: /posts/1'
const O3 = 'http · payload digest: NEXT_REDIRECT;replace;/posts/1;307;'
const N1 = 'http · payload digest: NEXT_HTTP_ERROR_FALLBACK;404'
const N2 = 'http · GET /posts/2 404 Not Found'
const N3 = 'http · <meta name="robots" content="noindex"/>'
const E1 = 'http · GET /dash/stats 500 Internal Server Error'
const E2 = 'server · ⨯ Error: db password wrong'
const E3 = "server ·   digest: '<digest>'"
const E4 = 'browser · Menu'
const E5 =
  'browser · Stats failed: Minified React error #441; visit https://react.dev/errors/441 for the full message or use the non-minified dev environment for full errors and additional helpful warnings. (<digest>)'
const E6 = 'browser · next dev: Stats failed: db password wrong (<digest>)'

const postsTree = (id: State): Step['nodes'] => ({ ...idle, root: 'sent', posts: 'sent', id })
const dashTree = (stats: State): Step['nodes'] => ({ ...idle, root: 'sent', dash: 'sent', stats })

export const steps: Step[] = [
  {
    title: 'One tree, two boundaries',
    caption:
      'posts/ has a not-found.tsx and dash/stats/ has an error.tsx. Each one wraps the part of the tree below it, like a try/catch around rendering.',
    line: 1,
    focus: 'tree',
    nodes: idle,
    out: [],
  },
  {
    title: 'GET /posts/1 renders',
    caption: 'id is 1: neither guard fires, the log line runs and the page returns its heading with status 200.',
    line: 6,
    focus: 'tree',
    nodes: postsTree('render'),
    status: '200',
    screen: 'Post 1',
    out: [R1, G1],
  },
  {
    title: 'redirect() throws',
    caption:
      'GET /posts/old. redirect() does not return: it throws a special error whose digest encodes the target and status. Rendering of this page stops on line 4.',
    line: 4,
    focus: 'tree',
    nodes: postsTree('dynamic'),
    thrown: { id: 'redirect', label: 'NEXT_REDIRECT', at: 'id' },
    out: [R1, G1],
  },
  {
    title: 'Next catches it at the top: 307',
    caption:
      'No error.tsx or not-found.tsx stops it. Next catches it above your layouts and turns it into a 307 with a Location header. The body is an empty error shell, none of the page.',
    line: 4,
    focus: 'response',
    nodes: postsTree('idle'),
    thrown: { id: 'redirect', label: 'NEXT_REDIRECT', at: 'top' },
    status: '307',
    out: [R1, G1, O1, O2, O3],
  },
  {
    title: 'Code after it never runs',
    caption:
      'The server never logs "rendering post old": line 6 was never reached. The browser follows the Location and the log line only appears for /posts/1.',
    line: 6,
    focus: 'tree',
    nodes: postsTree('render'),
    status: '200',
    screen: 'Post 1',
    out: [R1, G1, O1, O2, O3, R1, G1],
  },
  {
    title: 'try/catch swallows the redirect',
    caption:
      'Wrap redirect(\'/posts/1\') in try/catch on a page /trap: the catch gets an Error whose message is NEXT_REDIRECT, nothing reaches Next, and the page answers 200 "still here".',
    line: 4,
    focus: 'tree',
    nodes: postsTree('dynamic'),
    thrown: { id: 'redirect-caught', label: 'NEXT_REDIRECT', at: 'id', swallowed: true },
    status: '200 (!)',
    screen: 'still here',
    out: ['server · caught: NEXT_REDIRECT', 'http · GET /trap 200 OK · <h1>still here'],
  },
  {
    title: 'notFound() throws too',
    caption: 'GET /posts/2. notFound() throws another special error, digest NEXT_HTTP_ERROR_FALLBACK;404. Again, the log line below it never runs.',
    line: 5,
    focus: 'tree',
    nodes: postsTree('dynamic'),
    thrown: { id: 'notfound', label: 'notFound()', at: 'id' },
    out: [N1],
  },
  {
    title: 'The nearest not-found.tsx, a real 404',
    caption:
      'The not-found.tsx in posts/ catches it and renders inside the root layout. The status is a real 404, and Next adds a noindex robots tag.',
    line: 12,
    focus: 'notfound',
    nodes: { ...postsTree('idle') },
    thrown: { id: 'notfound', label: 'notFound()', at: 'notfound' },
    status: '404',
    screen: 'No such post',
    out: [N1, N2, N3],
  },
  {
    title: 'A real error in a nested segment',
    caption: 'GET /dash/stats. The dash layout renders its menu, then the stats page throws an ordinary Error.',
    line: 23,
    focus: 'tree',
    nodes: dashTree('render'),
    thrown: { id: 'error', label: 'Error', at: 'stats' },
    alert: true,
    out: [],
  },
  {
    title: 'error.tsx catches it, the layout stays',
    caption:
      'The nearest error.tsx replaces only the stats page. The dash layout and its Menu stay. The status is 500, and error.tsx, a client component, renders in the browser.',
    line: 30,
    focus: 'error',
    nodes: dashTree('idle'),
    thrown: { id: 'error', label: 'Error', at: 'error' },
    status: '500',
    screen: 'Menu + error',
    alert: true,
    out: [E1],
  },
  {
    title: 'The server logs the real error',
    caption: 'next start prints the message and stack, plus a digest: a hash that ties this log entry to what the user sees.',
    line: 23,
    focus: 'tree',
    nodes: dashTree('idle'),
    thrown: { id: 'error', label: 'Error', at: 'error' },
    status: '500',
    screen: 'Menu + error',
    alert: true,
    out: [E1, E2, E3],
  },
  {
    title: 'The browser gets a stand-in',
    caption:
      'error.message in the browser is not "db password wrong". It is React’s minified error #441, the generic "omitted in production" message. Only the digest matches the server log.',
    line: 29,
    focus: 'error',
    nodes: dashTree('idle'),
    thrown: { id: 'error', label: 'Error', at: 'error' },
    status: '500',
    screen: 'Menu + error',
    alert: true,
    out: [E1, E2, E3, E4, E5],
  },
  {
    title: 'In next dev you see the message',
    caption:
      'The development server sends the real message so you can debug. Never rely on that: in production, log the digest and look the error up on the server.',
    line: 30,
    focus: 'error',
    nodes: dashTree('idle'),
    thrown: { id: 'error', label: 'Error', at: 'error' },
    status: '500',
    screen: 'Menu + error',
    alert: true,
    out: [E1, E2, E3, E4, E5, E6],
  },
]
