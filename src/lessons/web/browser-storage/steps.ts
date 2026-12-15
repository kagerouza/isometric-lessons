import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * A server plus a page, run with `node scripts/check-web.mjs browser-storage.js` (headless Edge, served over
 * http://localhost). Output copied verbatim; identical on five runs. The same-origin iframe stands in for a second tab:
 * the storage event fires in every other window of the origin, frames included, and headless Edge blocks the popup a
 * real second tab would need (window.open returned null without a user gesture).
 */
export const code = `const http = require('node:http')
const page = \`<iframe></iframe><script>
  frames[0].addEventListener('storage', (e) => {
    console.log('frame heard', e.key, e.newValue)
  })
  addEventListener('storage', () => {
    console.log('this window heard it')
  })
  localStorage.setItem('cart', { id: 1 })
  console.log('cart:', localStorage.getItem('cart'))
  const req = indexedDB.open('shop', 1)
  req.onupgradeneeded = () =>
    req.result.createObjectStore('carts')
  req.onsuccess = () => {
    const tx = req.result.transaction('carts',
      'readwrite')
    const carts = tx.objectStore('carts')
    carts.put({ at: new Date(0) }, 'c1')
    carts.get('c1').onsuccess = (e) => {
      const { at } = e.target.result
      console.log('idb:', at instanceof Date)
    }
    tx.oncomplete = async () => {
      document.cookie = 'theme=dark'
      console.log('js sees:', document.cookie)
      await fetch('/api')
      done()
    }
  }
  console.log('idb: asked')
</script>\`
http.createServer((req, res) => {
  if (req.url !== '/') {
    console.log('Cookie:', req.headers.cookie)
    return res.end()
  }
  res.setHeader('set-cookie', 'sid=42; HttpOnly')
  res.end(page)
}).listen(0, function () {
  const { port } = this.address()
  console.log(\`open http://localhost:\${port}/\`)
})`

export type Cookie = 'sid' | 'theme'
type Tone = 'neutral' | 'stack' | 'macro' | 'micro' | 'webapi'

export interface Shelf {
  label: string
  tone: Tone
}

export interface Step extends BaseStep {
  /** Things in focus this step (amber): the page, the frame, a store, the server. */
  focus: ('win' | 'frame' | 'ls' | 'idb' | 'jar' | 'server')[]
  /** What localStorage holds. */
  ls?: Shelf
  /** What IndexedDB holds or is doing. */
  idb?: Shelf
  /** The storage event: delivered to the frame (arrow), not to the window that wrote (ring). */
  event?: boolean
  /** The cookie jar, and whether this step is document.cookie reading it. */
  jar: Cookie[]
  jsReads?: boolean
  /** A request on the network lane. */
  msg?: string
  /** The cookies the server received. */
  received: Cookie[]
}

const L = [
  'browser · cart: [object Object]',
  'browser · idb: asked',
  'browser · frame heard cart [object Object]',
  'browser · idb: true',
  'browser · js sees: theme=dark',
  'server · Cookie: sid=42; theme=dark',
]
const upto = (n: number) => L.slice(0, n)
const LS: Shelf = { label: 'cart: [object Object]', tone: 'webapi' }
const IDB: Shelf = { label: 'c1: { at: Date }', tone: 'micro' }

export const steps: Step[] = [
  {
    title: 'One origin, two windows',
    caption:
      'The server sets an HttpOnly sid cookie with the page. The page has an iframe from the same origin, standing in for a second tab. Both windows get a storage listener.',
    line: 3,
    focus: ['win', 'frame'],
    jar: ['sid'],
    received: [],
    out: [],
  },
  {
    title: 'localStorage keeps strings only',
    caption:
      'setItem stores String(value). An object becomes "[object Object]": the id is gone, and no error says so. Store JSON.stringify(value) and JSON.parse it back.',
    line: 10,
    focus: ['ls'],
    ls: LS,
    jar: ['sid'],
    received: [],
    out: upto(1),
  },
  {
    title: 'IndexedDB answers later',
    caption:
      'indexedDB.open() returns a request, not a database. Its result arrives in a later task, so “idb: asked”, the last line of the script, prints first. localStorage, by contrast, blocked until the write was done.',
    line: 30,
    focus: ['idb'],
    ls: LS,
    idb: { label: 'open shop v1 …', tone: 'macro' },
    jar: ['sid'],
    received: [],
    out: upto(2),
  },
  {
    title: 'The other window hears the write',
    caption:
      'The storage event fires in every other same-origin window that shares this localStorage: here the iframe, normally your other tabs. The window that wrote never gets it, so its listener stays silent.',
    line: 4,
    focus: ['frame'],
    ls: LS,
    idb: { label: 'open shop v1 …', tone: 'macro' },
    event: true,
    jar: ['sid'],
    received: [],
    out: upto(3),
  },
  {
    title: 'A transaction stores a real Date',
    caption:
      'In a readwrite transaction, put() stores a structured clone of the object, so the Date comes back as a Date, not a string. Maps, Blobs and typed arrays survive too. Functions and DOM nodes don’t.',
    line: 21,
    focus: ['idb'],
    ls: LS,
    idb: IDB,
    jar: ['sid'],
    received: [],
    out: upto(4),
  },
  {
    title: 'document.cookie can’t see HttpOnly',
    caption:
      'Assigning document.cookie adds one cookie; reading it returns a "k=v; k=v" string. It lists theme but not sid: an HttpOnly cookie is invisible to scripts, which is what keeps it from XSS.',
    line: 25,
    focus: ['jar'],
    ls: LS,
    idb: IDB,
    jar: ['sid', 'theme'],
    jsReads: true,
    received: [],
    out: upto(5),
  },
  {
    title: 'Every request carries every cookie',
    caption:
      'fetch("/api") sends both cookies in the Cookie header, the one JavaScript can’t read included. The server sees them on each request, whether it needs them or not. localStorage and IndexedDB never leave the browser.',
    line: 34,
    focus: ['server'],
    ls: LS,
    idb: IDB,
    jar: ['sid', 'theme'],
    msg: 'GET /api',
    received: ['sid', 'theme'],
    out: upto(6),
  },
  {
    title: 'Pick the store by what it does',
    caption:
      'localStorage: sync strings, about 5 MB, shared by every tab. sessionStorage: the same API, one per tab. IndexedDB: async, structured objects, transactions. Cookies: small, sent to the server with every request.',
    focus: [],
    ls: LS,
    idb: IDB,
    jar: ['sid', 'theme'],
    received: ['sid', 'theme'],
    out: upto(6),
  },
]
