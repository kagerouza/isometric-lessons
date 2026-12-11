import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Server Components cannot run in scripts/run-react.mjs (they need a bundler that understands
 * "use client" and the RSC renderer). The scene and the console are a SIMPLIFIED MODEL of the RSC
 * protocol: the console shows the payload as readable rows, not the real wire format.
 */
export const code = `// ProductPage.jsx (Server Component)
import { db } from './db';
import { AddToCart } from './AddToCart';

export async function ProductPage({ id }) {
  const p = await db.product(id);
  return (
    <article>
      <h1>{p.name}</h1>
      <Price cents={p.cents} />
      <AddToCart id={id} />
    </article>
  );
}

function Price({ cents }) {
  return <p>\${(cents / 100).toFixed(2)}</p>;
}

// AddToCart.jsx
'use client';
import { useState } from 'react';

export function AddToCart({ id }) {
  const [added, setAdded] = useState(false);
  return (
    <button onClick={() => setAdded(true)}>
      {added ? 'Added' : 'Add to cart'}
    </button>
  );
}
// GET /product/7: db has Desk lamp, 4999 cents`

export type ServerId = 'page' | 'db' | 'price' | 'ref'
export type BrowserId = 'article' | 'html' | 'bundle' | 'cart' | 'button'
/** idle · render: running now · done: finished · pending: waiting · skip: not run here (a reference) */
export type State = 'idle' | 'render' | 'done' | 'pending' | 'skip'
export type Zone = 'server' | 'payload' | 'browser'

export interface Step extends BaseStep {
  focus: Zone
  server: Partial<Record<ServerId, State>>
  /** How many payload rows exist so far. */
  rows: number
  browser: Partial<Record<BrowserId, State>>
  button: string
}

/** The payload rows, as a readable model. Row 0 of the console is a heading. */
export const PAYLOAD = [
  '<article>',
  '<h1>Desk lamp</h1>',
  '<p>$49.99</p>',
  '@1 = client ref "./AddToCart.jsx"',
  '<@1 id={7} />',
  '</article>',
]
const out = (rows: number) => (rows === 0 ? [] : ['// RSC payload (simplified model)', ...PAYLOAD.slice(0, rows)])

const SERVER_DONE = { page: 'done', db: 'done', price: 'done', ref: 'skip' } as const

export const steps: Step[] = [
  {
    title: 'A request arrives',
    caption:
      'The browser asks for /product/7. On the server, React calls ProductPage with id = 7. This code never leaves the server, so it may import a database client.',
    line: 5,
    focus: 'server',
    server: { page: 'render', db: 'idle' },
    rows: 0,
    browser: {},
    button: '',
    out: out(0),
  },
  {
    title: 'await the database',
    caption:
      'A Server Component can be async. React waits for db.product(7) to settle before it continues with this component. No useEffect, no loading state in the component.',
    line: 6,
    focus: 'server',
    server: { page: 'pending', db: 'render' },
    rows: 0,
    browser: {},
    button: '',
    out: out(0),
  },
  {
    title: 'The data is here',
    caption: 'p is { name: "Desk lamp", cents: 4999 }. ProductPage carries on and returns its JSX.',
    line: 7,
    focus: 'server',
    server: { page: 'render', db: 'done' },
    rows: 0,
    browser: {},
    button: '',
    out: out(0),
  },
  {
    title: 'HTML elements become output',
    caption:
      '<article> and <h1> are plain elements. React writes them into the payload as data: a tag, props and children, with the name already filled in.',
    line: 9,
    focus: 'payload',
    server: { page: 'render', db: 'done' },
    rows: 2,
    browser: {},
    button: '',
    out: out(2),
  },
  {
    title: 'Price runs on the server',
    caption:
      'Price has no "use client", so it is a Server Component too. React calls it right here, and only its result, <p>$49.99</p>, goes into the payload. Its code is never sent.',
    line: 17,
    focus: 'server',
    server: { page: 'done', db: 'done', price: 'render' },
    rows: 3,
    browser: {},
    button: '',
    out: out(3),
  },
  {
    title: 'AddToCart is not called',
    caption:
      'AddToCart comes from a "use client" module. On the server, that import is only a reference to the file, not a function React can call. Its useState and onClick mean nothing here.',
    line: 11,
    focus: 'server',
    server: { page: 'done', db: 'done', price: 'done', ref: 'skip' },
    rows: 3,
    browser: {},
    button: '',
    out: out(3),
  },
  {
    title: 'A reference plus props',
    caption:
      'The payload gets a pointer to ./AddToCart.jsx and the props to call it with. Props cross a network, so they must be serializable: id = 7 is fine, a function would not be.',
    line: 11,
    focus: 'payload',
    server: SERVER_DONE,
    rows: 5,
    browser: {},
    button: '',
    out: out(5),
  },
  {
    title: 'The payload is sent',
    caption:
      'The tree is done and the payload is streamed to the browser. It holds rendered output and holes marked "client component goes here", never server code.',
    line: 12,
    focus: 'payload',
    server: SERVER_DONE,
    rows: 6,
    browser: {},
    button: '',
    out: out(6),
  },
  {
    title: 'Browser: rebuild the tree',
    caption:
      'React in the browser reads the payload and creates <article>, <h1> and <p> straight from it. ProductPage and Price do not exist here: there is nothing to run.',
    line: 8,
    focus: 'browser',
    server: SERVER_DONE,
    rows: 6,
    browser: { article: 'done', html: 'done' },
    button: '',
    out: out(6),
  },
  {
    title: 'Load the client code',
    caption:
      'At @1 the payload points to a client module. The browser downloads AddToCart.jsx. This file, and what it imports, is the only component code in the bundle.',
    line: 21,
    focus: 'browser',
    server: SERVER_DONE,
    rows: 6,
    browser: { article: 'done', html: 'done', bundle: 'pending' },
    button: '',
    out: out(6),
  },
  {
    title: 'AddToCart renders in the browser',
    caption: 'Now React calls AddToCart with the props from the payload, { id: 7 }. useState gives false and the button says "Add to cart".',
    line: 25,
    focus: 'browser',
    server: SERVER_DONE,
    rows: 6,
    browser: { article: 'done', html: 'done', bundle: 'done', cart: 'render', button: 'done' },
    button: 'Add to cart',
    out: out(6),
  },
  {
    title: 'Click: plain client state',
    caption:
      'A click calls setAdded(true). Only AddToCart re-renders, in the browser. The server is not asked again; the rest of the page is untouched output.',
    line: 27,
    focus: 'browser',
    server: SERVER_DONE,
    rows: 6,
    browser: { article: 'done', html: 'done', bundle: 'done', cart: 'render', button: 'render' },
    button: 'Added',
    out: out(6),
  },
  {
    title: 'What shipped where',
    caption:
      'The db client, ProductPage and Price stayed on the server. The browser got their output plus one small client component. That split is the whole point of Server Components.',
    line: 2,
    focus: 'browser',
    server: SERVER_DONE,
    rows: 6,
    browser: { article: 'done', html: 'done', bundle: 'done', cart: 'done', button: 'done' },
    button: 'Added',
    out: out(6),
  },
]
