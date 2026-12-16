import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built and served with real Nuxt 4.7 (`node scripts/check-nuxt-lesson.mjs src/lessons/nuxt/state-and-payload`):
 * production build, Node server, headless Edge for the browser part. Output copied verbatim; identical over three runs.
 * The hydration error is real: production Nuxt prints only that one line, not which text differed.
 * Each request adds its ?add= item in setup, so the module-level array grows across requests on purpose.
 */
export const code = `// @file: app/composables/useCart.ts
const items = ref<string[]>([])
export const useCart = () => items

// @file: app/pages/index.vue
<script setup lang="ts">
const add = useRoute().query.add as string
const shared = useCart()
const mine = useState<string[]>('mine', () => [])
shared.value.push(add)
mine.value.push(add)
const seen = useState('seen', () => new Date(0))
const tags = useState('tags', () => new Set(['a']))
onMounted(() => console.log(
  mine.value.join(' '), seen.value instanceof Date,
  tags.value instanceof Set))
</script>
<template>
  <p>
    shared: {{ shared.join(' ') }},
    mine: {{ mine.join(' ') }}
  </p>
</template>

// @file: run.js
const text = (html) =>
  html.match(/<p>(.*?)<\\/p>/)[1].trim()
const show = async (path) =>
  console.log(text(await page(path)))
await show('/?add=tea')
await show('/?add=jam')
const tab = await open('/?add=egg')
console.log(text(await tab.html('#__nuxt')))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: the state or request in play now · held: state at rest, in the payload · ok: arrived as meant ·
 * cost: leaked between requests, added twice, a mismatch · idle: not involved.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Where the state lives in your code. */
  code: Plate[]
  /** What the server put in the page for the browser. */
  payload: Plate[]
  /** What each request rendered, and where. */
  html: Plate[]
}

const OUT = [
  'shared: tea, mine: tea',
  'shared: tea jam, mine: jam',
  'browser · error · Hydration completed but contains mismatches.',
  'browser · egg egg true true',
  'shared: egg, mine: egg egg',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })

export const steps: Step[] = [
  {
    title: 'A ref at module level',
    caption:
      'useCart returns a ref created once, when the file is first imported. On the server that means once per server process, and every request that calls useCart gets the same array.',
    line: at('const items = ref<string[]>([])'),
    code: [p('c-module', 'module ref', 'focus'), p('c-mine', 'useState mine', 'held'), p('c-more', 'Date + Set', 'held')],
    payload: [],
    html: [],
    out: [],
  },
  {
    title: 'useState: one per request',
    caption:
      'useState with a key creates the value inside the current request’s Nuxt app. Each request starts with its own empty mine, and the value is kept for the browser.',
    line: at('const mine = useState<string[]>(\'mine\''),
    code: [p('c-module', 'module ref', 'held'), p('c-mine', 'useState mine', 'focus'), p('c-more', 'Date + Set', 'held')],
    payload: [],
    html: [],
    out: [],
  },
  {
    title: 'The first request',
    caption:
      'The first request adds tea to both arrays. Both render tea; so far there is no difference between them.',
    line: at('await show(\'/?add=tea\')'),
    code: [p('c-module', 'module ref', 'held'), p('c-mine', 'useState mine', 'held'), p('c-more', 'Date + Set', 'held')],
    payload: [p('p-mine', 'mine: tea', 'held')],
    html: [p('r-tea', 'tea, mine: tea', 'ok')],
    out: upTo(1),
  },
  {
    title: 'The second request sees the first',
    caption:
      'The next request adds jam. mine is a new array, so it holds jam. shared still holds tea from the previous request: on a real server that is another user’s data.',
    line: at('await show(\'/?add=jam\')'),
    code: [p('c-module', 'module ref', 'cost', true), p('c-mine', 'useState mine', 'held'), p('c-more', 'Date + Set', 'held')],
    payload: [p('p-mine', 'mine: jam', 'held')],
    html: [p('r-tea', 'tea, mine: tea', 'held'), p('r-jam', 'tea jam, jam', 'cost', true)],
    out: upTo(2),
  },
  {
    title: 'useState goes into the payload',
    caption:
      'Every useState value is serialized into the page, in a script tag Nuxt reads before hydrating. It uses devalue, so a Date or a Set arrives as a Date or a Set, not as a string.',
    line: at('const seen = useState(\'seen\''),
    code: [p('c-module', 'module ref', 'held'), p('c-mine', 'useState mine', 'held'), p('c-more', 'Date + Set', 'focus')],
    payload: [p('p-mine', 'mine: jam', 'held'), p('p-seen', 'seen: Date', 'held'), p('p-tags', 'tags: Set', 'held')],
    html: [p('r-jam', 'tea jam, jam', 'cost')],
    out: upTo(2),
  },
  {
    title: 'The browser opens the page',
    caption:
      'Opening /?add=egg renders on the server first: shared becomes tea jam egg, mine is egg. The payload carries mine, seen and tags; the module ref is not in it.',
    line: at('const tab = await open(\'/?add=egg\')'),
    code: [p('c-module', 'module ref', 'cost'), p('c-mine', 'useState mine', 'held'), p('c-more', 'Date + Set', 'held')],
    payload: [p('p-mine', 'mine: egg', 'focus'), p('p-seen', 'seen: Date', 'held'), p('p-tags', 'tags: Set', 'held')],
    html: [p('r-server', 'server HTML', 'held')],
    out: upTo(2),
  },
  {
    title: 'The browser has its own module',
    caption:
      'Setup runs again in the browser. Its module ref is a fresh empty array, so shared is just egg, not what the server rendered. The text differs and hydration reports a mismatch.',
    line: at('shared.value.push(add)'),
    code: [p('c-module', 'module ref', 'cost', true), p('c-mine', 'useState mine', 'held'), p('c-more', 'Date + Set', 'held')],
    payload: [p('p-mine', 'mine: egg', 'held'), p('p-seen', 'seen: Date', 'held'), p('p-tags', 'tags: Set', 'held')],
    html: [p('r-server', 'server HTML', 'held'), p('r-mismatch', 'mismatch', 'cost', true)],
    out: upTo(3),
  },
  {
    title: 'Setup side effects run twice',
    caption:
      'mine arrived from the payload already holding egg, and the browser’s setup pushes egg again. useState carries values across; it doesn’t stop setup code from running on both sides.',
    line: at('mine.value.push(add)'),
    code: [p('c-module', 'module ref', 'held'), p('c-mine', 'useState mine', 'cost'), p('c-more', 'Date + Set', 'held')],
    payload: [p('p-mine', 'mine: egg', 'ok')],
    html: [p('r-server', 'server HTML', 'held'), p('r-mismatch', 'mismatch', 'cost'), p('r-twice', 'egg egg', 'cost', true)],
    out: upTo(3),
  },
  {
    title: 'Dates and Sets survive the trip',
    caption:
      'onMounted runs in the browser only. seen is still a Date and tags still a Set: devalue rebuilt them from the payload. A plain JSON payload would have turned both into strings or {}.',
    line: at('onMounted(() => console.log('),
    code: [p('c-module', 'module ref', 'held'), p('c-mine', 'useState mine', 'held'), p('c-more', 'Date + Set', 'ok')],
    payload: [p('p-seen', 'seen: Date', 'ok'), p('p-tags', 'tags: Set', 'ok')],
    html: [p('r-twice', 'egg egg', 'cost'), p('r-types', 'true true', 'ok')],
    out: upTo(4),
  },
  {
    title: 'Per request, in the payload, once',
    caption:
      'The page shows what the browser computed. Keep server state in useState (or Pinia), never in module variables, and make setup safe to run on both sides.',
    line: at('console.log(text(await tab.html'),
    code: [p('c-module', 'module ref', 'cost', true), p('c-mine', 'useState mine', 'held'), p('c-more', 'Date + Set', 'ok')],
    payload: [p('p-mine', 'mine: egg', 'held'), p('p-seen', 'seen: Date', 'ok'), p('p-tags', 'tags: Set', 'ok')],
    html: [p('r-jam', 'tea jam, jam', 'cost'), p('r-mismatch', 'mismatch', 'cost'), p('r-final', 'egg, egg egg', 'cost')],
    out: OUT,
  },
]
