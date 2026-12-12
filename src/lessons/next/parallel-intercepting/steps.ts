import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * Parallel and intercepting routes. Each `// app/…` section was saved as its own file (imports of
 * next/link and the type helpers left out), built with `next build` and served with `next start`
 * (Next.js 16.5.1). Browser lines come from headless Edge driven by playwright-core; http lines
 * from curl. Per-build values are placeholders: `<hash>` stands for the `_rsc` cache-busting value.
 */
export const code = `// app/layout.tsx
export default function Root(p: LayoutProps<'/'>) {
  return (
    <html>
      <body>{p.children}{p.modal}</body>
    </html>
  )
}

// app/@modal/default.tsx
export default function Default() {
  return null
}

// app/page.tsx
export default function Feed() {
  return <Link href="/photo/1">Photo 1</Link>
}

// app/@modal/(.)photo/[id]/page.tsx
export default async function Modal(
  p: PageProps<'/photo/[id]'>,
) {
  const { id } = await p.params
  return <dialog open>Modal: photo {id}</dialog>
}

// app/photo/[id]/page.tsx
export default async function Photo(
  p: PageProps<'/photo/[id]'>,
) {
  const { id } = await p.params
  return <h1>Full page: photo {id}</h1>
}`

/** idle: nothing / null · render: rendering now · static: prerendered at build · sent: in the browser, kept · dynamic: rendered per request */
export type State = 'idle' | 'render' | 'static' | 'sent' | 'dynamic'

export interface SlotContent {
  /** Stays the same while the same file fills the slot, so the block animates instead of re-mounting. */
  id: string
  label: string
  state: State
}

export interface Step extends BaseStep {
  focus?: 'layout' | 'children' | 'modal' | 'browser' | 'request'
  layout: State
  children?: SlotContent
  modal?: SlotContent
  /** What the browser tab shows. */
  screen: { url?: string; page?: string; dialog?: string }
  /** The request in flight, printed on the front row. */
  request?: { id: string; label: string }
  /** The build failed. */
  error?: boolean
}

const B1 = 'build · ┌ ○ /'
const B2 = 'build · ├ ○ /_not-found'
const B3 = 'build · ├ ƒ /(.)photo/[id]'
const B4 = 'build · └ ƒ /photo/[id]'
const BUILD = [B1, B2, B3, B4]
const H1 = 'http · GET / 200 (HTML)'
const R1 = 'browser · GET /photo/1?_rsc=<hash> · RSC: 1 · Next-Url: /'
const H2 = 'http · x-nextjs-rewritten-path: /(.)photo/1'
const V1 = 'browser · url /photo/1 · feed in DOM · <dialog>Modal: photo 1'
const V2 = 'browser · back · url / · no <dialog> · feed in DOM · no request'
const V3 = 'browser · forward · url /photo/1 · <dialog> again · no request'
const H3 = 'http · GET /photo/1 200 (HTML, no Next-Url)'
const V4 = 'browser · <h1>Full page: photo 1 · no feed link in DOM'
const H4 = 'http · payload: ["modal",{"s":"__DEFAULT__",…'

const feed = (state: State): SlotContent => ({ id: 'feed', label: 'page.tsx Feed', state })
const dflt = (state: State): SlotContent => ({ id: 'default', label: 'default → null', state })
const modal = (state: State): SlotContent => ({ id: 'modal', label: '(.)photo/[id]', state })
const photo = (state: State): SlotContent => ({ id: 'photo', label: 'photo/[id]', state })

export const steps: Step[] = [
  {
    title: 'One layout, two slots',
    caption:
      'A folder named @modal is a slot, not a URL segment. The root layout receives it as a prop next to children and places both. Each slot picks its own file for the current URL.',
    line: 5,
    focus: 'layout',
    layout: 'render',
    screen: {},
    out: [],
  },
  {
    title: 'The build sees two routes',
    caption:
      'next build lists the intercepting route /(.)photo/[id] beside the real /photo/[id]. (.) means the same route level: @modal is not a URL segment, so (.)photo catches /photo/[id].',
    line: 20,
    focus: 'modal',
    layout: 'idle',
    screen: {},
    out: BUILD,
  },
  {
    title: 'Hard load of /',
    caption:
      'children gets page.tsx, the prerendered feed. @modal has no page for /, so its default.tsx fills it, and that renders null. The browser shows only the feed.',
    line: 12,
    focus: 'browser',
    layout: 'sent',
    children: feed('static'),
    modal: dflt('idle'),
    screen: { url: '/', page: 'Feed · Photo 1' },
    request: { id: 'get-root', label: 'GET /' },
    out: [...BUILD, H1],
  },
  {
    title: 'A click is a soft navigation',
    caption:
      'Clicking the Link does not load a new document. The router fetches an RSC payload for /photo/1 and sends Next-Url: / so the server knows which page you are coming from.',
    line: 17,
    focus: 'request',
    layout: 'sent',
    children: feed('sent'),
    modal: dflt('idle'),
    screen: { url: '/', page: 'Feed · Photo 1' },
    request: { id: 'soft', label: 'RSC /photo/1 · Next-Url: /' },
    out: [...BUILD, H1, R1],
  },
  {
    title: 'The server intercepts',
    caption:
      'Because the navigation starts inside the layout that owns @modal, the server rewrites the request to /(.)photo/1. The modal page renders into the @modal slot.',
    line: 25,
    focus: 'modal',
    layout: 'sent',
    children: feed('sent'),
    modal: modal('render'),
    screen: { url: '/', page: 'Feed · Photo 1' },
    request: { id: 'soft', label: 'RSC /photo/1 · Next-Url: /' },
    out: [...BUILD, H1, R1, H2],
  },
  {
    title: 'A modal over the feed',
    caption:
      'The URL is now /photo/1, but children keeps the feed it already had: a soft navigation only replaces the slots that changed. The dialog sits on top of the feed in the same DOM.',
    line: 25,
    focus: 'browser',
    layout: 'sent',
    children: feed('sent'),
    modal: modal('sent'),
    screen: { url: '/photo/1', page: 'Feed · Photo 1', dialog: 'Modal: photo 1' },
    out: [...BUILD, H1, R1, H2, V1],
  },
  {
    title: 'Back closes the modal',
    caption:
      'Back returns to /. The router restores the previous slot state from its cache: @modal goes back to default, the feed never left. No request is made.',
    line: 12,
    focus: 'modal',
    layout: 'sent',
    children: feed('sent'),
    modal: dflt('idle'),
    screen: { url: '/', page: 'Feed · Photo 1' },
    out: [...BUILD, H1, R1, H2, V1, V2],
  },
  {
    title: 'Forward reopens it',
    caption: 'Forward puts the intercepted state back, again from the router cache. The modal is a history entry like any other page.',
    line: 25,
    focus: 'modal',
    layout: 'sent',
    children: feed('sent'),
    modal: modal('sent'),
    screen: { url: '/photo/1', page: 'Feed · Photo 1', dialog: 'Modal: photo 1' },
    out: [...BUILD, H1, R1, H2, V1, V2, V3],
  },
  {
    title: 'Reload: the full page',
    caption:
      'A reload is a plain document request with no Next-Url, so nothing intercepts it. children gets the real photo/[id] page, rendered per request. The feed is not in the DOM at all.',
    line: 33,
    focus: 'children',
    layout: 'render',
    children: photo('dynamic'),
    modal: dflt('idle'),
    screen: { url: '/photo/1', page: 'Full page: photo 1' },
    request: { id: 'hard', label: 'GET /photo/1 (document)' },
    out: [...BUILD, H1, R1, H2, V1, V2, V3, H3, V4],
  },
  {
    title: 'default.tsx fills the empty slot',
    caption:
      'On this hard load @modal has no page for /photo/1, so default.tsx renders. The payload marks the slot __DEFAULT__. That file is what lets / and /photo/1 load directly.',
    line: 11,
    focus: 'modal',
    layout: 'sent',
    children: photo('sent'),
    modal: dflt('render'),
    screen: { url: '/photo/1', page: 'Full page: photo 1' },
    out: [...BUILD, H1, R1, H2, V1, V2, V3, H3, V4, H4],
  },
  {
    title: 'Delete default.tsx: the build fails',
    caption:
      'Next 16.5 checks slots at build time. Every URL one slot matches must have a page or default.tsx in every sibling slot, so the build stops and names both URLs.',
    line: 10,
    focus: 'modal',
    layout: 'idle',
    screen: {},
    error: true,
    out: [
      'build · ⚠ Strict route matching is enabled by default. …',
      'build · Error: Parallel route slots cannot render the same URLs',
      'build · - / is missing a matching page or default.tsx in @modal',
      'build · - /photo/[id] is missing a matching page or default.tsx in @modal',
    ],
  },
  {
    title: 'The old behaviour: 404',
    caption:
      'With deprecated.looseRouteMatching: true the build passes, as older versions did, and both URLs 404 on a hard load. A soft navigation would still work, which is why this bug used to hide.',
    line: 10,
    focus: 'browser',
    layout: 'idle',
    screen: { url: '/photo/1', page: '404' },
    error: true,
    out: [...BUILD, 'http · GET / 404', 'http · GET /photo/1 404'],
  },
]
