import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-web-lesson.mjs src/lessons/sec/dom-xss`: the page is served over http://localhost and
 * opened in headless Edge (Chromium). Output copied verbatim; identical over repeated runs. The page sets its own hash
 * with history.replaceState to stand in for a link the reader clicked; the browser percent-encodes the quotes, spaces
 * and angle brackets, which is why the code decodes it. "payload ran" prints last because the image's error event
 * fires after the script finishes, once the request for x fails.
 */
export const code = `<p id="a"></p>
<p id="b"></p>
<script>
  // The reader opened a link someone sent them,
  // ending in #<img src=x onerror="…">
  history.replaceState(null, '', '#<img src=x ' +
    'onerror="console.log(\\'payload ran\\')">')

  const name = decodeURIComponent(
    location.hash.slice(1))

  // 1. As HTML: the browser parses the input.
  a.innerHTML = 'Hello, ' + name
  console.log('a elements:', a.children.length)

  // 2. As text: the input stays characters.
  b.textContent = 'Hello, ' + name
  console.log('b elements:', b.children.length)
  console.log('b text:', b.textContent.slice(0, 20))
</script>`

/**
 * One node in the page after the write. code: an element the page itself has · data: a text node · inject: an
 * element or attribute that came from the URL.
 */
export interface Part {
  kind: 'code' | 'data' | 'inject'
  label: string
}

export interface Step extends BaseStep {
  /** The fragment in the address bar. */
  hash?: string
  /** What the page has built so far, top to bottom. */
  dom: Part[]
  /** The payload's handler has run with the page's powers. */
  ran?: boolean
}

const HASH = '#<img src=x …'
const NAME: Part[] = [{ kind: 'data', label: 'name: a string' }]
const A: Part[] = [
  { kind: 'code', label: 'p#a' },
  { kind: 'data', label: '"Hello, "' },
  { kind: 'inject', label: '<img src=x>' },
  { kind: 'inject', label: 'onerror=…' },
]
const B: Part[] = [
  { kind: 'code', label: 'p#b' },
  { kind: 'data', label: '"Hello, <img…"' },
]
const O = ['log · a elements: 1', 'log · b elements: 0', 'log · b text: Hello, <img src=x on']

export const steps: Step[] = [
  {
    title: 'A link with a payload in the hash',
    caption:
      'The reader clicks a link to the site that ends in #<img src=x onerror=…>. Everything after # stays in the browser: the server is asked for / and never sees the payload.',
    line: 6,
    hash: HASH,
    dom: [],
    out: [],
  },
  {
    title: 'Read back from the URL',
    caption:
      'The page reads location.hash to greet the reader by name. The browser percent-encoded the quotes and brackets; decodeURIComponent turns them back into the original characters.',
    line: 9,
    hash: HASH,
    dom: NAME,
    out: [],
  },
  {
    title: 'innerHTML parses it',
    caption:
      'Assigning to innerHTML runs the HTML parser on the string. The text before the tag becomes a text node; <img src=x onerror=…> becomes a real element with a real event handler.',
    line: 13,
    hash: HASH,
    dom: A,
    out: [],
  },
  {
    title: 'An element appeared',
    caption: 'p#a now has one child element: the image. Nothing has run yet; the handler waits for the image to fail.',
    line: 14,
    hash: HASH,
    dom: A,
    out: O.slice(0, 1),
  },
  {
    title: 'textContent keeps it text',
    caption:
      'textContent never parses. The whole string becomes one text node, brackets and all, and p#b has no child elements.',
    line: 17,
    hash: HASH,
    dom: [...A, ...B],
    out: O.slice(0, 2),
  },
  {
    title: 'The reader sees the characters',
    caption:
      'b shows the payload as plain text. That is the right result: odd, harmless, and exactly what the person typed.',
    line: 19,
    hash: HASH,
    dom: [...A, ...B],
    out: O,
  },
  {
    title: 'The image fails, onerror runs',
    caption:
      'The request for x returns no image, the error event fires, and the attacker’s code runs in the site’s page: it can read the DOM and non-HttpOnly cookies and call the API as the reader.',
    line: 7,
    hash: HASH,
    dom: [...A, ...B],
    ran: true,
    out: [...O, 'log · payload ran'],
  },
  {
    title: 'Find the sinks',
    caption:
      'innerHTML, outerHTML, insertAdjacentHTML, document.write, eval and javascript: URLs all turn a string into code. Feed them only your own strings; put user text in with textContent.',
    line: 13,
    hash: HASH,
    dom: [...A, ...B],
    ran: true,
    out: [...O, 'log · payload ran'],
  },
]
