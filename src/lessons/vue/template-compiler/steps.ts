import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Vue 3.5 (`node scripts/check-vue-lesson.mjs src/lessons/vue/template-compiler`). Output copied
 * verbatim; identical over three runs. compileTemplate is the same compiler the SFC plugin and the runtime `template`
 * option use. Vue 3.5 caches fully static nodes in `_cache` (flag CACHED) where 3.4 hoisted them to module scope.
 */
export const code = `import { compileTemplate } from 'vue/compiler-sfc'
import { createApp, ref } from 'vue'

const source = \`<div>
  <h1>Cart</h1>
  <p :class="cls">{{ count }} items</p>
  <i v-if="count > 9">bulk</i>
</div>\`

// What did the compiler decide?
const { code } = compileTemplate({
  source, filename: 'Cart.vue', id: 'x',
})
console.log(code.match(/\\/\\* [A-Z, ]+ \\*\\//g))
console.log(code.match(/_hoisted_1 = .*/)[0])

// Now run the same template.
const count = ref(1)
const cls = ref('low')
createApp({
  template: source,
  setup: () => ({ count, cls }),
}).mount('#app')
console.log(html())

// Edit the DOM by hand, then change the data.
document.querySelector('h1').textContent = 'hacked'
document.querySelector('p').textContent = 'hacked'
count.value = 10
await tick()
console.log(html())

// Change only the class: the text is left alone.
document.querySelector('p').textContent = 'hacked'
cls.value = 'high'
await tick()
console.log(html())`

/**
 * A plate in the scene. focus: running now · held: at rest (template nodes, compiled parts, DOM as rendered) · ok:
 * updated as it should, cached · cost: the DOM out of step with the data · idle: skipped, a placeholder.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The template and your code: the statement running now. */
  left: Plate[]
  /** The compiled render function: one plate per element and what the compiler marked on it. */
  mid: Plate[]
  /** The DOM as it is after this step. */
  right: Plate[]
}

const OUT = [
  "[ '/* CACHED */', '/* TEXT, CLASS */' ]",
  '_hoisted_1 = { key: 0 }',
  '<div><h1>Cart</h1><p class="low">1 items</p><!--v-if--></div>',
  '<div><h1>hacked</h1><p class="low">10 items</p><i>bulk</i></div>',
  '<div><h1>hacked</h1><p class="high">hacked</p><i>bulk</i></div>',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const stmt = (label: string) => p('l-stmt', label, 'focus')
const tpl = [p('l-h1', '<h1>Cart</h1>', 'held'), p('l-p', '<p :class>', 'held'), p('l-i', '<i v-if>', 'held')]
const vars = (n: number, c: string) => [p('l-count', `count = ${n}`, 'held'), p('l-cls', `cls = '${c}'`, 'held')]
const h1 = (state: Plate['state'] = 'ok') => p('m-h1', 'h1 · CACHED', state)
const pf = (state: Plate['state'] = 'held', label = 'p · TEXT,CLASS') => p('m-p', label, state)
const ib = (state: Plate['state'] = 'held') => p('m-i', 'i · key 0', state)
const dom = (id: string, label: string, state: Plate['state'] = 'held', alert = false) => p(`r-${id}`, label, state, alert)

export const steps: Step[] = [
  {
    title: 'A template is compiled to code',
    caption:
      'compileTemplate turns the HTML-like string into JavaScript: a render function that returns virtual nodes. The SFC plugin runs this at build time; the template option runs it in the browser.',
    line: 11,
    left: [stmt('compileTemplate'), ...tpl],
    mid: [p('m-fn', 'render(_ctx)', 'focus')],
    right: [],
    out: [],
  },
  {
    title: 'Each element gets a patch flag',
    caption:
      'The compiler already knows what can change. The h1 has nothing dynamic, so it is CACHED: built once, kept forever. The p is marked TEXT, CLASS: only those two get compared on update.',
    line: 14,
    left: [stmt('match flags'), ...tpl],
    mid: [h1('focus'), pf('focus')],
    right: [],
    out: upTo(1),
  },
  {
    title: 'v-if becomes a branch with a key',
    caption:
      'v-if compiles to a ternary: the i element when count > 9, a comment node otherwise. Its props object { key: 0 } is hoisted out of the function so every render reuses it.',
    line: 15,
    left: [stmt('match hoisted'), ...tpl],
    mid: [h1(), pf(), ib('focus')],
    right: [],
    out: upTo(2),
  },
  {
    title: 'Running the same template',
    caption:
      'Passing template to createApp compiles the same string at runtime into the same render function. setup hands it count and cls, two refs the render will read.',
    line: 20,
    left: [stmt('createApp(…)'), ...vars(1, 'low')],
    mid: [h1(), pf(), ib()],
    right: [],
    out: upTo(2),
  },
  {
    title: 'The first render',
    caption:
      'mount runs the render once and builds the DOM. count is 1, so the v-if branch is a placeholder comment, <!--v-if-->, kept so Vue knows where the i goes later.',
    line: 24,
    left: [stmt('html()'), ...vars(1, 'low')],
    mid: [h1('focus'), pf('focus'), ib('focus')],
    right: [dom('h1', 'h1: Cart', 'ok'), dom('p', 'p.low: 1 items', 'ok'), dom('i', '<!--v-if-->', 'idle')],
    out: upTo(3),
  },
  {
    title: 'Someone edits the DOM by hand',
    caption:
      'Lines 27 and 28 write hacked into the h1 and the p behind Vue’s back. Vue doesn’t read the DOM, so nothing notices. Its last virtual tree still says Cart and 1 items.',
    line: 27,
    left: [stmt("textContent = …"), ...vars(1, 'low')],
    mid: [h1(), pf(), ib()],
    right: [dom('h1', 'h1: hacked', 'cost'), dom('p', 'p.low: hacked', 'cost'), dom('i', '<!--v-if-->', 'idle')],
    out: upTo(3),
  },
  {
    title: 'count changes, the render reruns',
    caption:
      'count = 10 triggers the component’s render effect. After a tick it builds a new virtual tree. The cached h1 comes straight from _cache: the same vnode as last time, so it is skipped.',
    line: 29,
    left: [stmt('count = 10'), ...vars(10, 'low')],
    mid: [h1('idle'), pf('focus'), ib('focus')],
    right: [dom('h1', 'h1: hacked', 'cost'), dom('p', 'p.low: hacked', 'cost'), dom('i', '<!--v-if-->', 'idle')],
    out: upTo(3),
  },
  {
    title: 'Only the flagged parts are patched',
    caption:
      'The p’s text went from 1 items to 10 items, so TEXT rewrites it and hacked is gone. The v-if branch swaps the comment for <i>bulk</i>. The h1 still says hacked: nothing about it is dynamic.',
    line: 31,
    left: [stmt('html()'), ...vars(10, 'low')],
    mid: [h1('idle'), pf('ok'), ib('ok')],
    right: [dom('h1', 'h1: hacked', 'cost', true), dom('p', 'p.low: 10 items', 'ok'), dom('i', '<i>bulk</i>', 'ok')],
    out: upTo(4),
  },
  {
    title: 'Only the class changes',
    caption:
      'The p is hacked again, then cls becomes high. The render reruns and compares the p’s new vnode with its old one: the class differs, the text is 10 items both times.',
    line: 35,
    left: [stmt("cls = 'high'"), ...vars(10, 'high')],
    mid: [h1('idle'), pf('focus'), ib()],
    right: [dom('h1', 'h1: hacked', 'cost'), dom('p', 'p.low: hacked', 'cost'), dom('i', '<i>bulk</i>', 'held')],
    out: upTo(4),
  },
  {
    title: 'Vue diffs vnodes, not the DOM',
    caption:
      'So only the class is written and hacked stays. Vue compares the old virtual tree with the new one and never looks at the page. Change the DOM yourself and Vue won’t repair it.',
    line: 37,
    left: [stmt('html()'), ...vars(10, 'high')],
    mid: [h1('idle'), pf('ok', 'p · CLASS only'), ib()],
    right: [dom('h1', 'h1: hacked', 'cost'), dom('p', 'p.high: hacked', 'cost', true), dom('i', '<i>bulk</i>', 'held')],
    out: OUT,
  },
]
