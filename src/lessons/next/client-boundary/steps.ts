import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Three files. Each `// app/…` part was saved as its own file (plus imports and a plain root layout), built
 * with `next build` and served with `next start` (Next.js 16.5.1); the browser was headless Edge
 * (playwright-core). The bundle check is `grep -rl "<marker>" .next/static` after the build. The failing
 * build in the last steps adds `onOpen={() => console.log('hi')}` to <Toggle> (and an `onOpen` prop to
 * Toggle). Output copied verbatim except: `…` marks trimmed text; chunk file names, module ids (44270) and
 * the error digest differ per build.
 */
export const code = `// app/page.tsx
export default function Page() {
  console.log('server: Page')
  return (
    <Toggle label="Details">
      <Stock />
    </Toggle>
  )
}

// app/stock.tsx
export async function Stock() {
  console.log('server: Stock')
  return <p>3 in stock</p>
}

// app/toggle.tsx
'use client'
export function Toggle({ label, children }) {
  const [open, setOpen] = useState(false)
  console.log('client: Toggle', open)
  return (
    <div>
      <button onClick={() => setOpen(!open)}>
        {label}
      </button>
      {open && children}
    </div>
  )
}

// try: onOpen={() => console.log('hi')} on line 5`

export type Zone = 'server' | 'bundle' | 'payload' | 'browser'
export type ServerId = 'page' | 'stock' | 'toggle'
/** idle · render: running now · static: rendered at build time · ref: a client reference, sent as a pointer */
export type ServerState = 'idle' | 'render' | 'static' | 'ref'
/** html: markup from the server, not interactive · live: hydrated · render: re-rendering now in the browser */
export type BrowserState = 'html' | 'live' | 'render'

export interface Step extends BaseStep {
  focus: Zone
  server: Partial<Record<ServerId, ServerState>>
  /** The bundle check has been run: show which source files have code in .next/static. */
  bundle: boolean
  /** Payload rows visible (0–3). */
  rows: number
  browser?: { toggle: BrowserState; open: boolean }
  /** The build failed: a prop could not cross the boundary. */
  error?: boolean
}

const O_PAGE = 'build · server: Page'
const O_STOCK = 'build · server: Stock'
const O_TOGGLE = 'build · client: Toggle false'
const O_TABLE = ['build · ┌ ○ /', 'build · └ ○ /_not-found']
const O_GREP = [
  'build · grep "server: Page"  .next/static → (none)',
  'build · grep "server: Stock" .next/static → (none)',
  'build · grep "client: Toggle" → chunks/….js, 372 bytes',
]
const O_CHUNK =
  'build ·   a.s(["Toggle",0,function({label:a,children:d}){let[e,f]=(0,c.useState)(!1);return console.log("client: Toggle",e),…'
const O_ROWS = [
  'http · 7:I[44270,["$2","$6"],"Toggle"]',
  'http · ["$","$L7",null,{"label":"Details","children":"$L8"}]',
  'http · 8:["$","p",null,{"children":"3 in stock"}]',
]
const O_GET = ['http · GET / → 200, the prerendered file', 'http · <body>…<div><button>Details</button></div>', 'server · (no log lines)']
const O_HYDRATE = 'browser · client: Toggle false'
const O_CLICK = ['browser · client: Toggle true', 'browser · <div><button>Details</button><p>3 in stock</p></div>', 'http · (no request)']
const O_ERR = [
  O_PAGE,
  O_STOCK,
  'build · Error occurred prerendering page "/".',
  'build · Error: Event handlers cannot be passed to Client Component props.',
  'build ·   {label: "Details", onOpen: function onOpen, children: ...}',
  'build ·                              ^^^^^^^^^^^^^^^',
  'build · If you need interactivity, consider converting part of this to a Client Component.',
  'build · Export encountered an error on /page: /, exiting the build.',
]

const S1 = [O_PAGE]
const S2 = [...S1, O_STOCK]
const S3 = [...S2, O_TOGGLE]
const S4 = [...S3, ...O_TABLE]
const S5 = [...S4, ...O_GREP]
const S6 = [...S5, O_CHUNK]
const S7 = [...S6, ...O_ROWS]
const S8 = [...S7, ...O_GET]
const S9 = [...S8, O_HYDRATE]
const S10 = [...S9, ...O_CLICK]

const BUILT = { page: 'static', stock: 'static', toggle: 'ref' } as const

export const steps: Step[] = [
  {
    title: 'One directive, one boundary',
    caption:
      'page.tsx and stock.tsx have no directive: Server Components. toggle.tsx starts with \'use client\', so importing it from page.tsx is where the server tree hands over to client code.',
    line: 17,
    focus: 'server',
    server: { page: 'idle', stock: 'idle', toggle: 'idle' },
    bundle: false,
    rows: 0,
    out: [],
  },
  {
    title: 'The build renders Page',
    caption:
      'Nothing here is dynamic, so next build prerenders /. Page runs once, in the build process, and logs to the build output.',
    line: 3,
    focus: 'server',
    server: { page: 'render', stock: 'idle', toggle: 'idle' },
    bundle: false,
    rows: 0,
    out: S1,
  },
  {
    title: 'Stock renders on the server too',
    caption:
      'Page wrote <Stock /> as Toggle’s child, but Page is the one that created that element, so the server renders it. Toggle will receive Stock’s result, never Stock itself.',
    line: 13,
    focus: 'server',
    server: { page: 'static', stock: 'render', toggle: 'idle' },
    bundle: false,
    rows: 0,
    out: S2,
  },
  {
    title: 'Toggle runs at build time too',
    caption:
      '“client: Toggle false” is in the build log. A client component is still rendered on the server once to produce HTML. \'use client\' means “also ships to the browser”, not “only runs there”.',
    line: 21,
    focus: 'server',
    server: { page: 'static', stock: 'static', toggle: 'render' },
    bundle: false,
    rows: 0,
    out: S3,
  },
  {
    title: 'A static route',
    caption: 'The route table marks / as ○: the HTML and the payload were written to files during the build. Requests will be served from them.',
    focus: 'server',
    server: BUILT,
    bundle: false,
    rows: 0,
    out: S4,
  },
  {
    title: 'What reached the browser bundle',
    caption:
      'Search .next/static, where every browser JS chunk lives, for each file’s log string. Page and Stock: nothing. Toggle: one chunk of 372 bytes. Server code is not minified away; it was never included.',
    line: 18,
    focus: 'bundle',
    server: BUILT,
    bundle: true,
    rows: 0,
    out: S5,
  },
  {
    title: 'That chunk is just Toggle',
    caption: 'The minified chunk registers the export “Toggle”: useState, the log, the onClick. No trace of Stock, even though Stock is rendered inside Toggle on screen.',
    line: 19,
    focus: 'bundle',
    server: BUILT,
    bundle: true,
    rows: 0,
    out: S6,
  },
  {
    title: 'Props cross as data',
    caption:
      'In the payload, row 7 points at Toggle’s chunk. The element passes label as a string and children as $L8, and row 8 is Stock’s output: a finished <p>, not a component.',
    line: 5,
    focus: 'payload',
    server: BUILT,
    bundle: true,
    rows: 3,
    out: S7,
  },
  {
    title: 'Served from the build',
    caption:
      'A request for / gets the prerendered HTML. The server prints nothing: no component ran. The <p> is not in the markup, because open is false, but it is in the inline payload.',
    focus: 'browser',
    server: BUILT,
    bundle: true,
    rows: 3,
    browser: { toggle: 'html', open: false },
    out: S8,
  },
  {
    title: 'Hydration runs Toggle',
    caption: 'The browser loads Toggle’s chunk and hydrates. Toggle runs again, now in the browser, and logs there. Page and Stock do not run: their output is already in the payload.',
    line: 21,
    focus: 'browser',
    server: BUILT,
    bundle: true,
    rows: 3,
    browser: { toggle: 'live', open: false },
    out: S9,
  },
  {
    title: 'Click: children appear, no request',
    caption:
      'setOpen(true) re-renders Toggle, and {open && children} now shows the <p> from row 8. No request goes out and nothing logs on the server: Stock rendered once, at build time.',
    line: 27,
    focus: 'browser',
    server: BUILT,
    bundle: true,
    rows: 3,
    browser: { toggle: 'render', open: true },
    out: S10,
  },
  {
    title: 'A function cannot cross',
    caption:
      'Add onOpen={() => console.log(\'hi\')} to <Toggle> on line 5 and rebuild. A function has no payload form, and on* props get this message. The build stops: the route cannot be prerendered.',
    line: 5,
    focus: 'payload',
    server: { page: 'render', stock: 'static', toggle: 'ref' },
    bundle: false,
    rows: 0,
    error: true,
    out: O_ERR,
  },
]
